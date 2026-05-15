import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";
import { assertSupabase } from "@/lib/server-records";

export async function GET(request: NextRequest) {
  return withApiError(async () => {
    const { searchParams } = new URL(request.url);
    const buyer = searchParams.get("buyer");
    const agentId = searchParams.get("agentId");
    const status = searchParams.get("status");

    let query = supabaseAdmin().from("tasks").select("*").order("created_at", { ascending: false });
    if (buyer) query = query.eq("buyer_wallet", buyer);
    if (agentId) query = query.eq("agent_id", agentId);
    if (status) query = query.eq("status", status);

    const { data, error } = await query;
    return jsonOk({ tasks: assertSupabase(data ?? [], error) });
  });
}
