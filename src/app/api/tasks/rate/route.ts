import { z } from "zod";
import { jsonError, jsonOk, withApiError } from "@/lib/api";
import { getAgentStats, waitForTransaction } from "@/lib/adapters/chain";
import { zeroGConfig } from "@/lib/env";
import { explorerTxUrl } from "@/lib/format";
import { getSession } from "@/lib/session";
import { getAgentOrThrow, getTaskOrThrow } from "@/lib/server-records";
import { supabaseAdmin } from "@/lib/db";

const rateSchema = z.object({
  taskId: z.string(),
  rating: z.number().int().min(1).max(5),
  ratingTxHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
});

export async function POST(request: Request) {
  return withApiError(async () => {
    const session = await getSession();
    if (!session) return jsonError("Sign in before rating a task", 401);

    const body = rateSchema.parse(await request.json());
    const task = await getTaskOrThrow(body.taskId);
    if (task.buyer_wallet !== session.wallet) return jsonError("Only the buyer can rate this task", 403);
    if (task.status !== "COMPLETE") return jsonError("Task is not complete", 400);

    await waitForTransaction(body.ratingTxHash as `0x${string}`);
    const { data: updatedTask } = await supabaseAdmin()
      .from("tasks")
      .update({ rating: body.rating, rating_tx_hash: body.ratingTxHash })
      .eq("id", task.id)
      .select("*")
      .single();

    const agent = await getAgentOrThrow(task.agent_id);
    await supabaseAdmin().from("transactions").upsert(
      {
        hash: body.ratingTxHash,
        type: "RATING",
        wallet: task.buyer_wallet,
        chain_id: zeroGConfig.chainId,
        explorer_url: explorerTxUrl(body.ratingTxHash),
        agent_id: agent.id,
        task_id: task.id,
      },
      { onConflict: "hash" },
    );

    const stats = await getAgentStats(task.on_chain_agent_id);
    await supabaseAdmin()
      .from("agents")
      .update({
        tasks_completed: stats.taskCount,
        avg_rating: stats.avgRating,
        accuracy_score: stats.accuracyScore,
        total_earnings_wei: stats.earningsWei,
      })
      .eq("id", agent.id);

    return jsonOk({ task: updatedTask });
  });
}
