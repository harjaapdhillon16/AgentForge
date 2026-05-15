import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";

export async function GET(request: NextRequest) {
  return withApiError(async () => {
    const wallet = new URL(request.url).searchParams.get("wallet");
    if (!wallet) return Response.json({ error: "wallet is required" }, { status: 400 });

    const [{ data: agents }, { data: transactions }] = await Promise.all([
      supabaseAdmin().from("agents").select("*").eq("creator_wallet", wallet).order("created_at", { ascending: false }),
      supabaseAdmin().from("transactions").select("*").eq("wallet", wallet).order("created_at", { ascending: false }),
    ]);

    const totalEarningsWei = (agents ?? []).reduce(
      (sum, agent) => sum + BigInt(agent.total_earnings_wei || "0"),
      0n,
    );
    const tasksCompleted = (agents ?? []).reduce((sum, agent) => sum + agent.tasks_completed, 0);

    return jsonOk({
      agents: agents ?? [],
      transactions: transactions ?? [],
      summary: {
        agentCount: agents?.length ?? 0,
        tasksCompleted,
        totalEarningsWei: totalEarningsWei.toString(),
      },
    });
  });
}
