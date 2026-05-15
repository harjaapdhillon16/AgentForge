import { getAddress } from "viem";
import { z } from "zod";
import { jsonError, jsonOk, withApiError } from "@/lib/api";
import {
  decodeFundsDeposited,
  getAgentStats,
  refundTaskOnChain,
  settleTaskOnChain,
  waitForTransaction,
} from "@/lib/adapters/chain";
import { runAgentInference } from "@/lib/adapters/router";
import { uploadEncryptedJsonToZeroG } from "@/lib/adapters/storage";
import { zeroGConfig } from "@/lib/env";
import { explorerTxUrl } from "@/lib/format";
import { getSession } from "@/lib/session";
import { assertSupabase, getAgentOrThrow, getTaskOrThrow } from "@/lib/server-records";
import { supabaseAdmin } from "@/lib/db";

const executeTaskSchema = z.object({
  taskId: z.string(),
  paymentTxHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
});

export async function POST(request: Request) {
  return withApiError(async () => {
    const session = await getSession();
    if (!session) return jsonError("Sign in before executing a task", 401);

    const body = executeTaskSchema.parse(await request.json());
    const task = await getTaskOrThrow(body.taskId);
    if (task.buyer_wallet !== session.wallet) return jsonError("Only the buyer can execute this task", 403);
    if (task.status !== "PENDING") return jsonError("Task is not pending payment", 400);

    const agent = await getAgentOrThrow(task.agent_id);
    const receipt = await waitForTransaction(body.paymentTxHash as `0x${string}`);
    const deposit = decodeFundsDeposited(receipt);
    if (deposit.taskId.toLowerCase() !== task.chain_task_id.toLowerCase()) {
      return jsonError("Payment transaction task ID mismatch", 400);
    }
    if (deposit.agentId.toString() !== task.on_chain_agent_id) {
      return jsonError("Payment transaction agent ID mismatch", 400);
    }
    if (getAddress(deposit.buyer) !== task.buyer_wallet) {
      return jsonError("Payment transaction buyer mismatch", 400);
    }
    if (deposit.amount.toString() !== task.price_wei) {
      return jsonError("Payment amount mismatch", 400);
    }

    await supabaseAdmin()
      .from("tasks")
      .update({ status: "RUNNING", payment_tx_hash: body.paymentTxHash })
      .eq("id", task.id);
    await supabaseAdmin().from("transactions").upsert(
      {
        hash: body.paymentTxHash,
        type: "PAYMENT_DEPOSIT",
        wallet: task.buyer_wallet,
        chain_id: zeroGConfig.chainId,
        explorer_url: explorerTxUrl(body.paymentTxHash),
        agent_id: agent.id,
        task_id: task.id,
      },
      { onConflict: "hash" },
    );

    try {
      const inference = await runAgentInference(agent, task.input);
      const logUpload = await uploadEncryptedJsonToZeroG({
        taskId: task.id,
        chainTaskId: task.chain_task_id,
        agentId: agent.id,
        onChainAgentId: task.on_chain_agent_id,
        buyerWallet: task.buyer_wallet,
        input: task.input,
        output: inference.output,
        completedAt: new Date().toISOString(),
      });

      const settle = await settleTaskOnChain(
        task.chain_task_id as `0x${string}`,
        logUpload.rootHash,
        inference.accuracyBps,
      );
      const completedAt = new Date().toISOString();
      const { data: updatedTask, error } = await supabaseAdmin()
        .from("tasks")
        .update({
          status: "COMPLETE",
          output: inference.output,
          settle_tx_hash: settle.hash,
          log_root: logUpload.rootHash,
          log_tx_hash: logUpload.txHash ?? null,
          log_key: logUpload.key,
          accuracy_bps: inference.accuracyBps,
          response_ms: inference.responseMs,
          completed_at: completedAt,
        })
        .eq("id", task.id)
        .select("*")
        .single();
      assertSupabase(updatedTask, error);

      await supabaseAdmin().from("transactions").upsert(
        {
          hash: settle.hash,
          type: "TASK_SETTLE",
          wallet: agent.creator_wallet,
          chain_id: zeroGConfig.chainId,
          explorer_url: settle.explorerUrl,
          agent_id: agent.id,
          task_id: task.id,
        },
        { onConflict: "hash" },
      );

      if (logUpload.txHash) {
        await supabaseAdmin().from("transactions").upsert(
          {
            hash: logUpload.txHash,
            type: "METADATA_UPLOAD",
            wallet: task.buyer_wallet,
            chain_id: zeroGConfig.chainId,
            explorer_url: explorerTxUrl(logUpload.txHash),
            agent_id: agent.id,
            task_id: task.id,
          },
          { onConflict: "hash" },
        );
      }

      const stats = await getAgentStats(task.on_chain_agent_id);
      await supabaseAdmin()
        .from("agents")
        .update({
          tasks_completed: stats.taskCount,
          avg_rating: stats.avgRating,
          accuracy_score: stats.accuracyScore,
          total_earnings_wei: stats.earningsWei,
          avg_response_ms: inference.responseMs,
        })
        .eq("id", agent.id);

      return jsonOk({ task: updatedTask, settleTxHash: settle.hash });
    } catch (error) {
      const refund = await refundTaskOnChain(task.chain_task_id as `0x${string}`).catch(() => null);
      await supabaseAdmin()
        .from("tasks")
        .update({
          status: refund ? "REFUNDED" : "FAILED",
          refund_tx_hash: refund?.hash ?? null,
          error_message: error instanceof Error ? error.message : "Task execution failed",
        })
        .eq("id", task.id);
      if (refund) {
        await supabaseAdmin().from("transactions").upsert(
          {
            hash: refund.hash,
            type: "REFUND",
            wallet: task.buyer_wallet,
            chain_id: zeroGConfig.chainId,
            explorer_url: refund.explorerUrl,
            agent_id: agent.id,
            task_id: task.id,
          },
          { onConflict: "hash" },
        );
      }
      throw error;
    }
  });
}
