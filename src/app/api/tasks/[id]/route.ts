import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { getTaskOrThrow } from "@/lib/server-records";

export async function GET(_request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withApiError(async () => {
    const { id } = await ctx.params;
    return jsonOk({ task: await getTaskOrThrow(id) });
  });
}
