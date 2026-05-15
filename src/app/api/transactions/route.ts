import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";
import { assertSupabase } from "@/lib/server-records";

export async function GET(request: NextRequest) {
  return withApiError(async () => {
    const { searchParams } = new URL(request.url);
    const wallet = searchParams.get("wallet");
    const agentId = searchParams.get("agentId");
    const taskId = searchParams.get("taskId");

    let query = supabaseAdmin().from("transactions").select("*").order("created_at", { ascending: false });
    if (wallet) query = query.eq("wallet", wallet);
    if (agentId) query = query.eq("agent_id", agentId);
    if (taskId) query = query.eq("task_id", taskId);

    const { data, error } = await query;
    return jsonOk({ transactions: assertSupabase(data ?? [], error) });
  });
}
