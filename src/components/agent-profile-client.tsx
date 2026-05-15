"use client";

import { Activity, Database, ExternalLink, Gauge, ShieldCheck, Star, Timer, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";
import { HireAgentPanel } from "@/components/hire-agent-panel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { categoryLabel } from "@/lib/categories";
import { explorerTxUrl, formatOg, formatRating, truncateMiddle } from "@/lib/format";
import type { AgentRecord, TaskRecord } from "@/lib/types";

export function AgentProfileClient({ id }: { id: string }) {
  const [agent, setAgent] = useState<AgentRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/agents/${id}`, { cache: "no-store" })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Could not load agent");
        setAgent(json.agent);
        setTasks(json.recentTasks ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load agent"));
  }, [id]);

  if (error) return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!agent) return <div className="text-sm text-zinc-500">Loading agent profile...</div>;

  const metrics = [
    ["Tasks", agent.tasks_completed.toLocaleString(), Activity],
    ["Rating", formatRating(agent.avg_rating), Star],
    ["Accuracy", `${agent.accuracy_score.toFixed(1)}%`, Gauge],
    ["Price", formatOg(agent.price_wei), WalletCards],
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_390px]">
      <div className="space-y-6">
        <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 bg-zinc-950 p-6 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-white/10 bg-white/10 text-white">{categoryLabel(agent.category)}</Badge>
              <Badge className="border-emerald-300/40 bg-emerald-300/15 text-emerald-100">
                <ShieldCheck size={14} />
                Agent ID {agent.on_chain_agent_id ?? "pending"}
              </Badge>
            </div>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight">{agent.name}</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-300">{agent.tagline}</p>
          </div>
          <div className="grid gap-px bg-stone-100 sm:grid-cols-4">
            {metrics.map(([label, value, Icon]) => (
              <div key={label} className="bg-white p-5">
                <Icon className={label === "Rating" ? "text-amber-500" : "text-emerald-700"} size={20} />
                <p className="mt-3 text-xs font-medium text-zinc-500">{label}</p>
                <p className="mt-1 text-2xl font-semibold text-zinc-950">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Database size={18} className="text-emerald-700" />
              <h2 className="font-semibold text-zinc-950">Input schema</h2>
            </div>
            <pre className="mt-3 overflow-auto rounded-md bg-zinc-950 p-4 text-xs leading-5 text-zinc-100">
              {JSON.stringify(agent.input_schema, null, 2)}
            </pre>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-700" />
              <h2 className="font-semibold text-zinc-950">Output format</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{agent.output_format}</p>
            <div className="mt-5 space-y-2 rounded-md border border-stone-200 bg-stone-50 p-3 text-sm text-zinc-600">
              <p>
                <span className="font-medium text-zinc-900">Dataset root:</span> {truncateMiddle(agent.dataset_root)}
              </p>
              <p>
                <span className="font-medium text-zinc-900">Metadata root:</span> {truncateMiddle(agent.metadata_root)}
              </p>
            </div>
          </Card>
        </section>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-zinc-950">Recent immutable task logs</h2>
            <Badge>{tasks.length} logs</Badge>
          </div>
          <div className="mt-4 divide-y divide-zinc-100">
            {tasks.map((task) => (
              <div key={task.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="font-medium text-zinc-800">{task.status}</span>
                <span className="flex items-center gap-1 text-zinc-500">
                  <Timer size={15} />
                  {task.response_ms ?? 0}ms
                </span>
                {task.settle_tx_hash ? (
                  <a className="inline-flex items-center gap-1 text-emerald-700" href={explorerTxUrl(task.settle_tx_hash)}>
                    Chain proof
                    <ExternalLink size={14} />
                  </a>
                ) : null}
              </div>
            ))}
            {!tasks.length ? <p className="py-4 text-sm text-zinc-500">No completed tasks yet.</p> : null}
          </div>
        </Card>
      </div>
      <HireAgentPanel agent={agent} />
    </div>
  );
}
