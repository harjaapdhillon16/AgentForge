"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserRole } from "@/lib/types";

type SessionResponse = {
  session: {
    wallet: string;
    role?: UserRole;
    displayName?: string;
  } | null;
  profile: {
    wallet: string;
    role: UserRole;
    display_name: string;
  } | null;
};

export function useSession() {
  const [data, setData] = useState<SessionResponse>({ session: null, profile: null });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/auth/session", { cache: "no-store" });
    const json = (await response.json()) as SessionResponse;
    setData(json);
    setLoading(false);
    return json;
  }, []);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      const json = (await response.json()) as SessionResponse;
      if (!active) return;
      setData(json);
      setLoading(false);
    }
    void loadSession();
    return () => {
      active = false;
    };
  }, [refresh]);

  return { ...data, loading, refresh };
}

export async function signInWithWallet(
  wallet: string,
  signMessageAsync: (args: { message: string }) => Promise<string>,
  role: UserRole,
  displayName?: string,
) {
  const nonceResponse = await fetch("/api/auth/nonce", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wallet }),
  });
  const nonce = await nonceResponse.json();
  if (!nonceResponse.ok) throw new Error(nonce.error ?? "Could not create nonce");

  const signature = await signMessageAsync({ message: nonce.message });
  const verifyResponse = await fetch("/api/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wallet, signature, role, displayName }),
  });
  const verified = await verifyResponse.json();
  if (!verifyResponse.ok) throw new Error(verified.error ?? "Wallet verification failed");
  return verified;
}
