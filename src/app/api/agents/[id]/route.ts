import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { getAgentOrThrow } from "@/lib/server-records";
import { supabaseAdmin } from "@/lib/db";

export async function GET(_request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withApiError(async () => {
    const { id } = await ctx.params;
    const agent = await getAgentOrThrow(id);
    const { data: tasks } = await supabaseAdmin()
      .from("tasks")
      .select("*")
      .eq("agent_id", agent.id)
      .order("created_at", { ascending: false })
      .limit(10);

    return jsonOk({ agent, recentTasks: tasks ?? [] });
  });
}
