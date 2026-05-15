import { NextRequest } from "next/server";
import { jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";
import { assertSupabase } from "@/lib/server-records";

export async function GET(request: NextRequest) {
  return withApiError(async () => {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const creator = searchParams.get("creator");
    const includeDrafts = searchParams.get("drafts") === "true";

    let query = supabaseAdmin().from("agents").select("*").order("created_at", { ascending: false });
    if (!includeDrafts) query = query.eq("is_live", true);
    if (category && category !== "ALL") query = query.eq("category", category);
    if (creator) query = query.eq("creator_wallet", creator);
    if (search) {
      const pattern = `%${search.replaceAll("%", "")}%`;
      query = query.or(`name.ilike.${pattern},tagline.ilike.${pattern},output_format.ilike.${pattern}`);
    }

    const { data, error } = await query;
    return jsonOk({ agents: assertSupabase(data ?? [], error) });
  });
}
