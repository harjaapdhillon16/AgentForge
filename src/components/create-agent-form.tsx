"use client";

import { Database, FileJson2, Rocket, UploadCloud, WalletCards } from "lucide-react";
import { useState } from "react";
import { useAccount, useWriteContract } from "wagmi";
import { agentForgeAbi } from "@/lib/contract";
import { categories } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/field";

type PreparedAgent = {
  agent: { id: string; name: string };
  contractArgs: {
    contractAddress: `0x${string}`;
    metadataRoot: `0x${string}`;
    priceWei: string;
    category: string;
  };
};

export function CreateAgentForm() {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [liveAgentId, setLiveAgentId] = useState<string | null>(null);

  async function submit(formData: FormData) {
    if (!address) throw new Error("Connect and sign in with your creator wallet first.");
    formData.set("creatorWallet", address);
    setStatus("Uploading encrypted dataset and public metadata to 0G Storage");

    const prepareResponse = await fetch("/api/agents/prepare", {
      method: "POST",
      body: formData,
    });
    const prepared = (await prepareResponse.json()) as PreparedAgent & { error?: string };
    if (!prepareResponse.ok) throw new Error(prepared.error ?? "Could not prepare agent");

    setStatus("Registering on-chain Agent ID");
    const txHash = await writeContractAsync({
      address: prepared.contractArgs.contractAddress,
      abi: agentForgeAbi,
      functionName: "registerAgent",
      args: [
        prepared.contractArgs.metadataRoot,
        BigInt(prepared.contractArgs.priceWei),
        prepared.contractArgs.category,
      ],
    });

    setStatus("Finalizing marketplace listing");
    const finalizeResponse = await fetch("/api/agents/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId: prepared.agent.id, txHash }),
    });
    const finalized = await finalizeResponse.json();
    if (!finalizeResponse.ok) throw new Error(finalized.error ?? "Could not finalize agent");
    setLiveAgentId(finalized.agent.id);
    setStatus("Agent is live");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <Card className="p-6">
      <form
        className="grid gap-5"
        action={(formData) => {
          setError(null);
          submit(formData).catch((err) => {
            setError(err instanceof Error ? err.message : "Could not create agent");
            setStatus(null);
          });
        }}
      >
        <div className="flex items-center gap-3 border-b border-stone-100 pb-5">
          <span className="flex size-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
            <UploadCloud size={20} />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-zinc-950">Create a verified agent</h1>
            <p className="text-sm text-zinc-500">Dataset and metadata are written to 0G before Agent ID registration.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Agent name</Label>
            <Input id="name" name="name" placeholder="Alpha Diligence Analyst" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              name="category"
              className="h-10 w-full rounded-md border border-stone-200 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              required
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tagline">One-line description</Label>
          <Textarea
            id="tagline"
            name="tagline"
            placeholder="Reviews public-company filings and flags revenue, margin, and liquidity risks."
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="priceOg">Price per task in native 0G</Label>
            <Input id="priceOg" name="priceOg" placeholder="0.02" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dataset">Proprietary dataset</Label>
            <Input id="dataset" name="dataset" type="file" required />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="inputSchema">Input schema JSON</Label>
            <Textarea
              id="inputSchema"
              name="inputSchema"
              defaultValue={JSON.stringify({ task: "string", context: "optional string" }, null, 2)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="outputFormat">Output format</Label>
            <Textarea
              id="outputFormat"
              name="outputFormat"
              defaultValue="Structured report with summary, key findings, confidence, and recommended next actions."
              required
            />
          </div>
        </div>

        <Button className="w-full md:w-fit" type="submit">
          <WalletCards size={16} />
          Upload, register, and publish
        </Button>
        {status ? <p className="text-sm font-medium text-emerald-700">{status}</p> : null}
        {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
        {liveAgentId ? (
          <a className="text-sm font-medium text-emerald-700" href={`/agent/${liveAgentId}`}>
            Open live agent profile
          </a>
        ) : null}
      </form>
      </Card>
      <aside className="space-y-3">
        {[
          [Database, "1. Storage", "Dataset and public metadata are uploaded to 0G Storage."],
          [Rocket, "2. Agent ID", "Your wallet registers the agent on 0G Galileo."],
          [FileJson2, "3. Marketplace", "Supabase stores searchable metadata for fast browsing."],
        ].map(([Icon, title, copy]) => (
          <Card key={title as string} className="p-4">
            <Icon className="text-emerald-700" size={20} />
            <p className="mt-3 font-semibold text-zinc-950">{title as string}</p>
            <p className="mt-1 text-sm leading-6 text-zinc-600">{copy as string}</p>
          </Card>
        ))}
      </aside>
    </div>
  );
}
