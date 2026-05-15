import { randomUUID } from "node:crypto";
import { getAddress } from "viem";
import { z } from "zod";
import { jsonError, jsonOk, withApiError } from "@/lib/api";
import { chainTaskId, contractAddress } from "@/lib/adapters/chain";
import { getSession } from "@/lib/session";
import { assertSupabase, ensureProfile, getAgentOrThrow } from "@/lib/server-records";
import { supabaseAdmin } from "@/lib/db";

const prepareTaskSchema = z.object({
  agentId: z.string(),
  buyerWallet: z.string(),
  input: z.unknown(),
});

export async function POST(request: Request) {
  return withApiError(async () => {
    const session = await getSession();
    if (!session) return jsonError("Sign in before hiring an agent", 401);

    const body = prepareTaskSchema.parse(await request.json());
    const buyerWallet = getAddress(body.buyerWallet);
    if (session.wallet !== buyerWallet) return jsonError("Wallet session mismatch", 403);

    const agent = await getAgentOrThrow(body.agentId);
    if (!agent.is_live || !agent.on_chain_agent_id) return jsonError("Agent is not live on-chain", 400);
    await ensureProfile(buyerWallet, "BUYER");

    const taskId = randomUUID();
    const onChainTaskId = chainTaskId(taskId);
    const { data: task, error } = await supabaseAdmin()
      .from("tasks")
      .insert({
        id: taskId,
        chain_task_id: onChainTaskId,
        agent_id: agent.id,
        on_chain_agent_id: agent.on_chain_agent_id,
        buyer_wallet: buyerWallet,
        input: body.input,
        price_wei: agent.price_wei,
      })
      .select("*")
      .single();

    return jsonOk({
      task: assertSupabase(task, error),
      payment: {
        contractAddress: contractAddress(),
        taskId: onChainTaskId,
        onChainAgentId: agent.on_chain_agent_id,
        valueWei: agent.price_wei,
      },
    });
  });
}
