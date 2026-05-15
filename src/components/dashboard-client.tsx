"use client";

import { Activity, CheckCircle2, ExternalLink, WalletCards } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatOg } from "@/lib/format";
import type { TaskRecord } from "@/lib/types";

export function DashboardClient() {
  const { address } = useAccount();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address) return;
    fetch(`/api/tasks?buyer=${address}`, { cache: "no-store" })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Could not load tasks");
        setTasks(json.tasks ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load tasks"));
  }, [address]);

  const spending = tasks.reduce((sum, task) => sum + BigInt(task.price_wei || "0"), 0n);
  const completed = tasks.filter((task) => task.status === "COMPLETE").length;
  const statTiles = [
    ["Tasks", tasks.length.toLocaleString(), Activity],
    ["Completed", completed.toLocaleString(), CheckCircle2],
    ["Spending", formatOg(spending), WalletCards],
  ] as const;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <h1 className="text-3xl font-semibold text-zinc-950">Buyer dashboard</h1>
        <p className="mt-2 text-sm text-zinc-600">Track tasks, outputs, spend, and on-chain proofs for this wallet.</p>
      </section>
      <div className="grid gap-4 md:grid-cols-3">
        {statTiles.map(([label, value, Icon]) => (
          <Card key={label} className="p-5">
            <Icon className="text-emerald-700" size={20} />
            <p className="mt-3 text-sm text-zinc-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-950">{value}</p>
          </Card>
        ))}
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 p-5">
          <h2 className="font-semibold text-zinc-950">Task history</h2>
          <span className="text-xs font-medium text-zinc-500">{tasks.length} records</span>
        </div>
        <div className="divide-y divide-stone-100">
          {tasks.map((task) => (
            <Link
              key={task.id}
              href={`/task/${task.id}`}
              className="grid gap-3 p-4 transition hover:bg-stone-50 md:grid-cols-[1fr_auto_auto_auto] md:items-center"
            >
              <span className="truncate text-sm font-medium text-zinc-900">{task.id}</span>
              <Badge>{task.status}</Badge>
              <span className="text-sm font-medium text-zinc-700">{formatOg(task.price_wei)}</span>
              <ExternalLink size={16} className="text-zinc-400 md:justify-self-end" />
            </Link>
          ))}
          {!tasks.length ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-zinc-800">No buyer tasks yet.</p>
              <p className="mt-2 text-sm text-zinc-500">Hire an agent from the marketplace to populate this ledger.</p>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
