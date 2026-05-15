import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { requiredEnv } from "@/lib/env";

const SESSION_COOKIE = "agentforge_session";
const NONCE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export type AppSession = {
  wallet: string;
  role?: "BUYER" | "CREATOR";
  displayName?: string;
};

function base64url(input: Buffer | string) {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string) {
  return createHmac("sha256", requiredEnv("AUTH_SECRET")).update(payload).digest("base64url");
}

export function createNonce() {
  return {
    nonce: randomBytes(16).toString("hex"),
    expiresAt: new Date(Date.now() + NONCE_TTL_MS),
  };
}

export function createLoginMessage(wallet: string, nonce: string) {
  return [
    "AgentForge wallet sign-in",
    "",
    `Wallet: ${wallet}`,
    `Nonce: ${nonce}`,
    "Network: 0G Galileo Testnet",
    "",
    "Sign this message to authenticate. This does not authorize a transaction.",
  ].join("\n");
}

export function signSession(session: AppSession) {
  const body = base64url(
    JSON.stringify({
      ...session,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
  );
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token?: string): AppSession | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const expectedBytes = Buffer.from(expected);
  const signatureBytes = Buffer.from(signature);
  if (expectedBytes.length !== signatureBytes.length) return null;
  if (!timingSafeEqual(expectedBytes, signatureBytes)) return null;

  const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as AppSession & {
    exp: number;
  };
  if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
  return {
    wallet: parsed.wallet,
    role: parsed.role,
    displayName: parsed.displayName,
  };
}

export async function getSession() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function setSession(session: AppSession) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
