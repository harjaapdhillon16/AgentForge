import { getAddress } from "viem";
import { z } from "zod";
import { jsonError, jsonOk, withApiError } from "@/lib/api";
import { decodeAgentRegistered, waitForTransaction } from "@/lib/adapters/chain";
import { zeroGConfig } from "@/lib/env";
import { explorerTxUrl } from "@/lib/format";
import { getSession } from "@/lib/session";
import { assertSupabase, getAgentOrThrow } from "@/lib/server-records";
import { supabaseAdmin } from "@/lib/db";

const finalizeSchema = z.object({
  agentId: z.string(),
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
});

export async function POST(request: Request) {
  return withApiError(async () => {
    const session = await getSession();
    if (!session) return jsonError("Sign in before finalizing an agent", 401);

    const body = finalizeSchema.parse(await request.json());
    const agent = await getAgentOrThrow(body.agentId);
    if (agent.creator_wallet !== session.wallet) return jsonError("Only the creator can finalize this agent", 403);

    const receipt = await waitForTransaction(body.txHash as `0x${string}`);
    const event = decodeAgentRegistered(receipt);
    if (getAddress(event.creator) !== agent.creator_wallet) {
      return jsonError("Registration transaction creator does not match this agent", 400);
    }
    if (event.metadataRoot.toLowerCase() !== agent.metadata_root.toLowerCase()) {
      return jsonError("Registration metadata root does not match this agent", 400);
    }

    const { data: updated, error } = await supabaseAdmin()
      .from("agents")
      .update({
        on_chain_agent_id: event.agentId.toString(),
        is_live: true,
        register_tx_hash: body.txHash,
      })
      .eq("id", agent.id)
      .select("*")
      .single();
    assertSupabase(updated, error);

    await supabaseAdmin().from("transactions").upsert(
      {
        hash: body.txHash,
        type: "AGENT_REGISTERED",
        wallet: agent.creator_wallet,
        chain_id: zeroGConfig.chainId,
        explorer_url: explorerTxUrl(body.txHash),
        agent_id: agent.id,
      },
      { onConflict: "hash" },
    );

    return jsonOk({ agent: updated });
  });
}
