import { MissingEnvError } from "@/lib/env";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return Response.json(data, init);
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return Response.json({ error: message, details }, { status });
}

export async function withApiError(handler: () => Promise<Response>) {
  try {
    return await handler();
  } catch (error) {
    console.error(error);
    if (error instanceof MissingEnvError) {
      return jsonError(error.message, 500);
    }
    if (error instanceof Error) {
      return jsonError(error.message, 500);
    }
    return jsonError("Unexpected server error", 500);
  }
}
