import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { getAgentStats } from "@/lib/adapters/chain";

export async function GET(request: NextRequest) {
  return withApiError(async () => {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");
    if (!agentId) return Response.json({ error: "agentId is required" }, { status: 400 });
    return jsonOk({ stats: await getAgentStats(agentId) });
  });
}
