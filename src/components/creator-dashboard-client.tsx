"use client";

import { BarChart3, Coins, ListChecks, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { AgentCard } from "@/components/agent-card";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatOg } from "@/lib/format";
import type { AgentRecord, TransactionRecord } from "@/lib/types";

type CreatorSummary = {
  agents: AgentRecord[];
  transactions: TransactionRecord[];
  summary: {
    agentCount: number;
    tasksCompleted: number;
    totalEarningsWei: string;
  };
};

export function CreatorDashboardClient() {
  const { address } = useAccount();
  const [data, setData] = useState<CreatorSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address) return;
    fetch(`/api/creator/summary?wallet=${address}`, { cache: "no-store" })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Could not load creator dashboard");
        setData(json);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load creator dashboard"));
  }, [address]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-zinc-950">Creator dashboard</h1>
          <p className="mt-2 text-sm text-zinc-600">Manage deployed agents, earnings, and proof logs.</p>
        </div>
        <ButtonLink href="/creator/new">
          <Plus size={16} />
          New agent
        </ButtonLink>
      </section>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <BarChart3 className="text-emerald-700" size={20} />
          <p className="mt-3 text-sm text-zinc-500">Agents</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">{data?.summary.agentCount ?? 0}</p>
        </Card>
        <Card className="p-5">
          <ListChecks className="text-emerald-700" size={20} />
          <p className="mt-3 text-sm text-zinc-500">Tasks completed</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">{data?.summary.tasksCompleted ?? 0}</p>
        </Card>
        <Card className="p-5">
          <Coins className="text-emerald-700" size={20} />
          <p className="mt-3 text-sm text-zinc-500">Total earnings</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">
            {formatOg(data?.summary.totalEarningsWei ?? "0")}
          </p>
        </Card>
      </div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-950">Your agents</h2>
        <span className="text-sm text-zinc-500">{data?.agents.length ?? 0} listings</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data?.agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} />
        ))}
      </div>
      {data && !data.agents.length ? <p className="text-sm text-zinc-500">No creator agents yet.</p> : null}
    </div>
  );
}
