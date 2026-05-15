"use client";

import { ExternalLink, ShieldCheck, Star, Timer } from "lucide-react";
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="rounded-xl border border-zinc-200 bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{categoryLabel(agent.category)}</Badge>
            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">
              <ShieldCheck size={14} />
              On-chain Agent ID {agent.on_chain_agent_id ?? "pending"}
            </Badge>
          </div>
          <h1 className="mt-4 text-4xl font-semibold text-zinc-950">{agent.name}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600">{agent.tagline}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">Tasks</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-950">{agent.tasks_completed}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">Rating</p>
              <p className="mt-1 flex items-center gap-1 text-2xl font-semibold text-zinc-950">
                <Star size={18} className="text-amber-500" />
                {formatRating(agent.avg_rating)}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">Accuracy</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-950">{agent.accuracy_score.toFixed(1)}%</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">Price</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-950">{formatOg(agent.price_wei)}</p>
            </Card>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <h2 className="font-semibold text-zinc-950">Input schema</h2>
            <pre className="mt-3 overflow-auto rounded-md bg-zinc-950 p-4 text-xs leading-5 text-zinc-100">
              {JSON.stringify(agent.input_schema, null, 2)}
            </pre>
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold text-zinc-950">Output format</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{agent.output_format}</p>
            <div className="mt-5 space-y-2 text-sm text-zinc-600">
              <p>Dataset root: {truncateMiddle(agent.dataset_root)}</p>
              <p>Metadata root: {truncateMiddle(agent.metadata_root)}</p>
            </div>
          </Card>
        </section>

        <Card className="p-5">
          <h2 className="font-semibold text-zinc-950">Recent immutable task logs</h2>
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
