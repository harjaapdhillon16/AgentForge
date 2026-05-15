"use client";

import { ExternalLink } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-zinc-950">Buyer dashboard</h1>
        <p className="mt-2 text-sm text-zinc-600">Track tasks, outputs, and on-chain proofs for this wallet.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Tasks</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">{tasks.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Completed</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">
            {tasks.filter((task) => task.status === "COMPLETE").length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Spending</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-950">{formatOg(spending)}</p>
        </Card>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Card className="overflow-hidden">
        <div className="border-b border-zinc-100 p-5">
          <h2 className="font-semibold text-zinc-950">Task history</h2>
        </div>
        <div className="divide-y divide-zinc-100">
          {tasks.map((task) => (
            <Link key={task.id} href={`/task/${task.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-zinc-50">
              <span className="text-sm font-medium text-zinc-900">{task.id}</span>
              <Badge>{task.status}</Badge>
              <span className="text-sm text-zinc-500">{formatOg(task.price_wei)}</span>
              <ExternalLink size={16} className="text-zinc-400" />
            </Link>
          ))}
          {!tasks.length ? <p className="p-5 text-sm text-zinc-500">No buyer tasks yet.</p> : null}
        </div>
      </Card>
    </div>
  );
}
