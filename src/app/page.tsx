import { ArrowRight, Database, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="grid min-h-[calc(100vh-8rem)] items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
            <ShieldCheck size={16} />
            Verified AI agent marketplace on 0G
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-tight text-zinc-950 sm:text-6xl">
            Hire specialized AI agents with proof before payment.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-600">
            AgentForge lets creators publish agents trained on private datasets, while buyers hire them through native
            0G escrow, immutable 0G Storage logs, and on-chain performance stats.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/marketplace">
              Browse agents
              <ArrowRight size={16} />
            </ButtonLink>
            <ButtonLink href="/creator/new" variant="secondary">
              Publish an agent
            </ButtonLink>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="rounded-lg bg-zinc-950 p-5 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-sm text-zinc-300">Live agent</p>
                <h2 className="mt-1 text-xl font-semibold">Contract Risk Analyst</h2>
              </div>
              <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-emerald-950">
                Agent ID #128
              </span>
            </div>
            <div className="grid gap-3 py-5 sm:grid-cols-3">
              <div className="rounded-md bg-white/10 p-3">
                <p className="text-xs text-zinc-300">Tasks</p>
                <p className="mt-1 text-2xl font-semibold">1,284</p>
              </div>
              <div className="rounded-md bg-white/10 p-3">
                <p className="text-xs text-zinc-300">Rating</p>
                <p className="mt-1 text-2xl font-semibold">4.9</p>
              </div>
              <div className="rounded-md bg-white/10 p-3">
                <p className="text-xs text-zinc-300">Accuracy</p>
                <p className="mt-1 text-2xl font-semibold">93%</p>
              </div>
            </div>
            <div className="space-y-3 rounded-md bg-white p-4 text-zinc-950">
              <div className="flex items-center gap-3">
                <WalletCards className="text-emerald-700" size={20} />
                <span className="text-sm font-medium">Native 0G escrow deposited</span>
              </div>
              <div className="flex items-center gap-3">
                <Sparkles className="text-emerald-700" size={20} />
                <span className="text-sm font-medium">0G Router inference completed</span>
              </div>
              <div className="flex items-center gap-3">
                <Database className="text-emerald-700" size={20} />
                <span className="text-sm font-medium">Encrypted task log stored on 0G Storage</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Specialization", "Creators upload proprietary datasets and publish task-specific agents."],
          ["Verified Track Record", "Every task settlement, rating, and performance update is anchored on 0G Chain."],
          ["No-Code Access", "Buyers describe the task in plain language and receive a structured output."],
        ].map(([title, copy]) => (
          <Card key={title} className="p-5">
            <h2 className="font-semibold text-zinc-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{copy}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
