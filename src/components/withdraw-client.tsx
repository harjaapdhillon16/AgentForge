"use client";

import { Coins } from "lucide-react";
import { useEffect, useState } from "react";
import { useWriteContract } from "wagmi";
import { agentForgeAbi } from "@/lib/contract";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function WithdrawClient() {
  const [contractAddress, setContractAddress] = useState<`0x${string}` | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { writeContractAsync } = useWriteContract();

  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then((response) => response.json())
      .then((json) => setContractAddress(json.contractAddress))
      .catch(() => undefined);
  }, []);

  return (
    <Card className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold text-zinc-950">Withdraw creator earnings</h1>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        Earnings are accumulated in the AgentForge contract after task settlement. Withdrawal sends native 0G to the
        connected creator wallet.
      </p>
      <Button
        className="mt-6"
        type="button"
        disabled={!contractAddress}
        onClick={() => {
          if (!contractAddress) return;
          setError(null);
          setStatus("Awaiting wallet confirmation");
          writeContractAsync({
            address: contractAddress,
            abi: agentForgeAbi,
            functionName: "withdrawEarnings",
          })
            .then((hash) => setStatus(`Withdrawal submitted: ${hash}`))
            .catch((err) => {
              setError(err instanceof Error ? err.message : "Withdrawal failed");
              setStatus(null);
            });
        }}
      >
        <Coins size={16} />
        Withdraw earnings
      </Button>
      {status ? <p className="mt-4 break-all text-sm font-medium text-emerald-700">{status}</p> : null}
      {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
    </Card>
  );
}
