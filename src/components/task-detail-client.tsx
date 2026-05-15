"use client";

import { ExternalLink, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useWriteContract } from "wagmi";
import { agentForgeAbi } from "@/lib/contract";
import { explorerTxUrl, formatOg, truncateMiddle } from "@/lib/format";
import type { TaskRecord } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function TaskDetailClient({ id }: { id: string }) {
  const [task, setTask] = useState<TaskRecord | null>(null);
  const [rating, setRating] = useState(5);
  const [contractAddress, setContractAddress] = useState<`0x${string}` | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { writeContractAsync } = useWriteContract();

  useEffect(() => {
    fetch(`/api/tasks/${id}`, { cache: "no-store" })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Could not load task");
        setTask(json.task);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load task"));
  }, [id]);

  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then(async (response) => {
        const json = await response.json();
        if (response.ok) setContractAddress(json.contractAddress);
      })
      .catch(() => undefined);
  }, []);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!task) return <p className="text-sm text-zinc-500">Loading task...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-zinc-950">Task detail</h1>
        <p className="mt-2 text-sm text-zinc-600">Task ID {task.id}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Status</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-950">{task.status}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Price</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-950">{formatOg(task.price_wei)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Accuracy</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-950">{task.accuracy_bps ? task.accuracy_bps / 100 : 0}%</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Log root</p>
          <p className="mt-2 text-sm font-semibold text-zinc-950">{truncateMiddle(task.log_root)}</p>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold text-zinc-950">Input</h2>
          <pre className="mt-3 overflow-auto rounded-md bg-zinc-950 p-4 text-xs text-zinc-100">
            {JSON.stringify(task.input, null, 2)}
          </pre>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold text-zinc-950">Output</h2>
          <pre className="mt-3 overflow-auto rounded-md bg-zinc-950 p-4 text-xs text-zinc-100">
            {JSON.stringify(task.output, null, 2)}
          </pre>
        </Card>
      </div>
      <Card className="p-5">
        <h2 className="font-semibold text-zinc-950">On-chain proof</h2>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {task.payment_tx_hash ? (
            <a className="inline-flex items-center gap-1 text-emerald-700" href={explorerTxUrl(task.payment_tx_hash)}>
              Payment tx
              <ExternalLink size={14} />
            </a>
          ) : null}
          {task.settle_tx_hash ? (
            <a className="inline-flex items-center gap-1 text-emerald-700" href={explorerTxUrl(task.settle_tx_hash)}>
              Settlement tx
              <ExternalLink size={14} />
            </a>
          ) : null}
          {task.rating_tx_hash ? (
            <a className="inline-flex items-center gap-1 text-emerald-700" href={explorerTxUrl(task.rating_tx_hash)}>
              Rating tx
              <ExternalLink size={14} />
            </a>
          ) : null}
        </div>
      </Card>
      {task.status === "COMPLETE" && !task.rating ? (
        <Card className="p-5">
          <h2 className="font-semibold text-zinc-950">Rate this agent</h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              value={rating}
              onChange={(event) => setRating(Number(event.target.value))}
              className="h-10 rounded-md border border-zinc-200 bg-white px-3 text-sm"
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} stars
                </option>
              ))}
            </select>
            <Button
              type="button"
              onClick={() => {
                if (!contractAddress) {
                  setError("Rating needs the deployed contract address in the browser flow.");
                  return;
                }
                writeContractAsync({
                  address: contractAddress,
                  abi: agentForgeAbi,
                  functionName: "logTaskOutcome",
                  args: [task.chain_task_id as `0x${string}`, rating],
                })
                  .then((hash) =>
                    fetch("/api/tasks/rate", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ taskId: task.id, rating, ratingTxHash: hash }),
                    }).then(async (response) => {
                      const json = await response.json();
                      if (!response.ok) throw new Error(json.error ?? "Could not store rating");
                      setTask(json.task);
                    }),
                  )
                  .catch((err) => setError(err instanceof Error ? err.message : "Could not rate task"));
              }}
            >
              <Star size={16} />
              Submit rating
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
