import { jsonOk, withApiError } from "@/lib/api";
import { clearSession } from "@/lib/session";

export async function POST() {
  return withApiError(async () => {
    await clearSession();
    return jsonOk({ ok: true });
  });
}
