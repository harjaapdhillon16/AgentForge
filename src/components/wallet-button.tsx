"use client";

import { LogOut, ShieldCheck, Wallet } from "lucide-react";
import { useState } from "react";
import { useAccount, useConnect, useDisconnect, useSignMessage } from "wagmi";
import { truncateMiddle } from "@/lib/format";
import type { UserRole } from "@/lib/types";
import { signInWithWallet, useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";

export function WalletButton({ role = "BUYER" }: { role?: UserRole }) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const session = useSession();
  const [error, setError] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);

  async function signIn() {
    if (!address) return;
    setError(null);
    setSigning(true);
    try {
      await signInWithWallet(address, signMessageAsync, role);
      await session.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setSigning(false);
    }
  }

  if (!isConnected) {
    return (
      <Button
        type="button"
        variant="secondary"
        onClick={() => connect({ connector: connectors[0] })}
        disabled={isPending || !connectors[0]}
      >
        <Wallet size={16} />
        Connect
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {session.session?.wallet === address ? (
        <span className="inline-flex h-10 items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-800">
          <ShieldCheck size={16} />
          {truncateMiddle(address)}
        </span>
      ) : (
        <Button type="button" variant="accent" onClick={signIn} disabled={signing}>
          <ShieldCheck size={16} />
          {signing ? "Signing" : "Sign in"}
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        onClick={() => {
          void fetch("/api/auth/logout", { method: "POST" }).finally(() => {
            disconnect();
            void session.refresh();
          });
        }}
        aria-label="Disconnect wallet"
        title="Disconnect wallet"
      >
        <LogOut size={16} />
      </Button>
      {error ? <span className="basis-full text-xs text-red-600">{error}</span> : null}
    </div>
  );
}
