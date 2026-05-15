import { getAddress } from "viem";
import { jsonOk, withApiError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/db";
import { createLoginMessage, createNonce } from "@/lib/session";
import { assertSupabase } from "@/lib/server-records";

export async function POST(request: Request) {
  return withApiError(async () => {
    const { wallet } = (await request.json()) as { wallet?: string };
    const normalized = getAddress(wallet || "");
    const { nonce, expiresAt } = createNonce();

    const { error } = await supabaseAdmin().from("auth_nonces").upsert(
      {
        wallet: normalized,
        nonce,
        expires_at: expiresAt.toISOString(),
      },
      { onConflict: "wallet" },
    );
    assertSupabase(true, error);

    return jsonOk({
      wallet: normalized,
      nonce,
      message: createLoginMessage(normalized, nonce),
      expiresAt,
    });
  });
}
