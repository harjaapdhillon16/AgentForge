import { jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
  return withApiError(async () => {
    const session = await getSession();
    if (!session) return jsonOk({ session: null, profile: null });

    const { data: profile } = await supabaseAdmin()
      .from("app_profiles")
      .select("*")
      .eq("wallet", session.wallet)
      .maybeSingle();

    return jsonOk({ session, profile });
  });
}
