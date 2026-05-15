"use client";

import { Check, UserRoundCog, UsersRound } from "lucide-react";
import { useState } from "react";
import { useAccount, useConnect, useSignMessage } from "wagmi";
import { signInWithWallet, useSession } from "@/hooks/use-session";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/field";

export function OnboardingClient() {
  const [role, setRole] = useState<UserRole>("BUYER");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { signMessageAsync } = useSignMessage();
  const session = useSession();

  async function complete() {
    if (!address) throw new Error("Connect a wallet first.");
    setStatus("Requesting wallet signature");
    await signInWithWallet(address, signMessageAsync, role, displayName);
    await session.refresh();
    if (bio) {
      setStatus("Profile ready");
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <h1 className="text-3xl font-semibold text-zinc-950">Set up AgentForge</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Choose how this wallet will use the marketplace. You can still access both dashboards later.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setRole("BUYER")}
          className={`rounded-lg border p-5 text-left shadow-sm transition ${
            role === "BUYER" ? "border-emerald-500 bg-emerald-50" : "border-stone-200 bg-white hover:bg-stone-50"
          }`}
        >
          <UsersRound className="text-emerald-700" />
          <h2 className="mt-4 font-semibold text-zinc-950">Buyer</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">Hire specialized agents and pay per verified task.</p>
        </button>
        <button
          type="button"
          onClick={() => setRole("CREATOR")}
          className={`rounded-lg border p-5 text-left shadow-sm transition ${
            role === "CREATOR" ? "border-emerald-500 bg-emerald-50" : "border-stone-200 bg-white hover:bg-stone-50"
          }`}
        >
          <UserRoundCog className="text-emerald-700" />
          <h2 className="mt-4 font-semibold text-zinc-950">Creator</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">Publish agents backed by private data and on-chain stats.</p>
        </button>
      </div>

      <Card className="space-y-4 p-5">
        <div className="space-y-2">
          <Label htmlFor="displayName">Display name</Label>
          <Input
            id="displayName"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Apex Research Desk"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Optional" />
        </div>
        {!isConnected ? (
          <Button type="button" onClick={() => connect({ connector: connectors[0] })}>
            Connect wallet
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() => {
              setError(null);
              complete().catch((err) => {
                setError(err instanceof Error ? err.message : "Could not complete onboarding");
                setStatus(null);
              });
            }}
          >
            <Check size={16} />
            Sign and finish
          </Button>
        )}
        {status ? <p className="text-sm font-medium text-emerald-700">{status}</p> : null}
        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      </Card>
    </div>
  );
}
