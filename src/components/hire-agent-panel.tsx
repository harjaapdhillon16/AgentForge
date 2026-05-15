"use client";

import { CheckCircle2, Loader2, LockKeyhole, Send, WalletCards } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { agentForgeAbi } from "@/lib/contract";
import { formatOg } from "@/lib/format";
import type { AgentRecord } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label, Textarea } from "@/components/ui/field";

type PreparedTask = {
  task: {
    id: string;
    chain_task_id: `0x${string}`;
  };
  payment: {
    contractAddress: `0x${string}`;
    taskId: `0x${string}`;
    onChainAgentId: string;
    valueWei: string;
  };
};

export function HireAgentPanel({ agent }: { agent: AgentRecord }) {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();
  const [error, setError] = useState<string | null>(null);
  const { isLoading: waitingForPayment } = useWaitForTransactionReceipt({ hash: txHash });

  async function hire() {
    if (!address) {
      setError("Connect and sign in with your wallet first.");
      return;
    }
    setError(null);
    setStatus("Preparing escrow task");

    const prepareResponse = await fetch("/api/tasks/prepare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentId: agent.id,
        buyerWallet: address,
        input: {
          task: input,
        },
      }),
    });
    const prepared = (await prepareResponse.json()) as PreparedTask & { error?: string };
    if (!prepareResponse.ok) throw new Error(prepared.error ?? "Could not prepare task");

    setStatus("Awaiting native 0G escrow payment");
    const paymentHash = await writeContractAsync({
      address: prepared.payment.contractAddress,
      abi: agentForgeAbi,
      functionName: "depositFunds",
      args: [prepared.payment.taskId, BigInt(prepared.payment.onChainAgentId)],
      value: BigInt(prepared.payment.valueWei),
    });
    setTxHash(paymentHash);

    setStatus("Running 0G Router inference and writing immutable task log");
    const executeResponse = await fetch("/api/tasks/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskId: prepared.task.id,
        paymentTxHash: paymentHash,
      }),
    });
    const executed = await executeResponse.json();
    if (!executeResponse.ok) throw new Error(executed.error ?? "Task execution failed");

    setTaskId(prepared.task.id);
    setStatus("Task complete");
  }

  return (
    <Card className="sticky top-24 p-5">
      <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-950">Hire this agent</h2>
          <p className="mt-1 text-sm text-zinc-500">Escrow price: {formatOg(agent.price_wei)}</p>
        </div>
        {taskId ? <CheckCircle2 className="text-emerald-600" size={22} /> : null}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
          <WalletCards size={16} className="text-emerald-700" />
          <p className="mt-2 font-semibold text-zinc-900">Escrowed</p>
          <p className="mt-1 text-zinc-500">Native 0G</p>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
          <LockKeyhole size={16} className="text-emerald-700" />
          <p className="mt-2 font-semibold text-zinc-900">Logged</p>
          <p className="mt-1 text-zinc-500">0G Storage</p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <Label htmlFor="task-input">Task request</Label>
        <Textarea
          className="min-h-40"
          id="task-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Paste a contract, describe a finance analysis, or ask for a research brief."
        />
        <Button
          type="button"
          className="w-full"
          disabled={!input.trim() || waitingForPayment}
          onClick={() => {
            hire().catch((err) => setError(err instanceof Error ? err.message : "Could not hire agent"));
          }}
        >
          {status && status !== "Task complete" ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
          {status && status !== "Task complete" ? status : "Pay and run"}
        </Button>
        {status ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
            {status}
          </div>
        ) : null}
        {taskId ? (
          <Link className="block rounded-md bg-zinc-950 px-3 py-2 text-center text-sm font-medium text-white" href={`/task/${taskId}`}>
            Open completed task
          </Link>
        ) : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </div>
    </Card>
  );
}
