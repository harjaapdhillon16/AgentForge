"use client";

import { ExternalLink, History, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";
import { formatEther } from "viem";
import { useAccount, useBalance } from "wagmi";
import { Card } from "@/components/ui/card";
import { explorerAddressUrl } from "@/lib/format";
import type { TransactionRecord } from "@/lib/types";

export function WalletClient() {
  const { address } = useAccount();
  const { data: balance } = useBalance({ address, chainId: 16602 });
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  useEffect(() => {
    if (!address) return;
    fetch(`/api/transactions?wallet=${address}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((json) => setTransactions(json.transactions ?? []))
      .catch(() => undefined);
  }, [address]);

  return (
    <div className="space-y-6">
      <div>
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h1 className="text-3xl font-semibold text-zinc-950">Wallet</h1>
          <p className="mt-2 text-sm text-zinc-600">Native 0G balance and marketplace transaction history.</p>
        </section>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <WalletCards className="text-emerald-700" size={20} />
          <p className="mt-3 text-sm text-zinc-500">Connected wallet</p>
          <p className="mt-2 break-all text-lg font-semibold text-zinc-950">{address ?? "Not connected"}</p>
          {address ? (
            <a className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-700" href={explorerAddressUrl(address)}>
              Open in explorer
              <ExternalLink size={14} />
            </a>
          ) : null}
        </Card>
        <Card className="p-5">
          <WalletCards className="text-emerald-700" size={20} />
          <p className="mt-3 text-sm text-zinc-500">0G balance</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">
            {balance
              ? `${Number(formatEther(balance.value)).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${balance.symbol}`
              : "0 0G"}
          </p>
          <a className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-700" href="https://faucet.0g.ai">
            Open faucet
            <ExternalLink size={14} />
          </a>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <div className="flex items-center gap-2 border-b border-stone-100 p-5">
          <History className="text-emerald-700" size={18} />
          <h2 className="font-semibold text-zinc-950">Transaction history</h2>
        </div>
        <div className="divide-y divide-stone-100">
          {transactions.map((tx) => (
            <a
              key={tx.hash}
              className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm hover:bg-zinc-50"
              href={tx.explorer_url}
            >
              <span className="font-medium text-zinc-900">{tx.type}</span>
              <span className="text-zinc-500">{tx.hash.slice(0, 10)}...</span>
              <ExternalLink size={15} className="text-zinc-400" />
            </a>
          ))}
          {!transactions.length ? <p className="p-5 text-sm text-zinc-500">No tracked transactions yet.</p> : null}
        </div>
      </Card>
    </div>
  );
}
