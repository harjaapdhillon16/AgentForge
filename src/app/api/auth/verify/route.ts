import { getAddress, verifyMessage } from "viem";
import { z } from "zod";
import { jsonError, jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";
import { createLoginMessage, setSession } from "@/lib/session";
import { assertSupabase, ensureProfile } from "@/lib/server-records";

const verifySchema = z.object({
  wallet: z.string(),
  signature: z.string(),
  role: z.enum(["BUYER", "CREATOR"]).default("BUYER"),
  displayName: z.string().min(1).max(80).optional(),
});

export async function POST(request: Request) {
  return withApiError(async () => {
    const body = verifySchema.parse(await request.json());
    const wallet = getAddress(body.wallet);
    const supabase = supabaseAdmin();
    const { data: nonceRecord, error } = await supabase
      .from("auth_nonces")
      .select("*")
      .eq("wallet", wallet)
      .single();

    assertSupabase(nonceRecord, error);
    if (new Date(nonceRecord.expires_at).getTime() < Date.now()) {
      return jsonError("Sign-in nonce expired", 401);
    }

    const valid = await verifyMessage({
      address: wallet,
      message: createLoginMessage(wallet, nonceRecord.nonce),
      signature: body.signature as `0x${string}`,
    });
    if (!valid) return jsonError("Invalid wallet signature", 401);

    const profile = await ensureProfile(wallet, body.role, body.displayName);
    await supabase.from("auth_nonces").delete().eq("wallet", wallet);
    await setSession({
      wallet,
      role: profile.role,
      displayName: profile.display_name,
    });

    return jsonOk({ profile });
  });
}
