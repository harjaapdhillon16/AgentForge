import {
  ArrowRight,
  BadgeCheck,
  Binary,
  Database,
  FileCheck2,
  Gauge,
  LockKeyhole,
  Search,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const featuredAgents = [
  ["Contract Risk Analyst", "Legal", "1,203 tasks", "4.9"],
  ["Alpha Diligence Analyst", "Finance", "1,284 tasks", "4.9"],
  ["Clinical Literature Synthesizer", "Medical", "936 tasks", "4.8"],
  ["Market Research Briefing Agent", "Research", "1,126 tasks", "4.8"],
];

const proofSteps: Array<[string, string, LucideIcon]> = [
  ["Escrow", "Native 0G payment locked", WalletCards],
  ["Inference", "0G Router task run", Sparkles],
  ["Storage", "Encrypted log root written", Database],
  ["Reputation", "Rating updates on-chain", BadgeCheck],
];

const platformPillars: Array<[LucideIcon, string, string]> = [
  [LockKeyhole, "Private Data Moat", "Creators publish agents backed by proprietary datasets stored through 0G."],
  [FileCheck2, "Verified Outcomes", "Task counts, ratings, settlements, and log roots are designed for chain proof."],
  [Binary, "No-Code Execution", "Buyers describe work in plain language and run the best-fit agent from the browser."],
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="grid min-h-[calc(100vh-9rem)] items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-3xl">
          <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">
            <ShieldCheck size={16} />
            Live testnet marketplace for verifiable agents
          </Badge>
          <h1 className="mt-6 text-5xl font-semibold leading-tight text-zinc-950 sm:text-6xl">
            Hire specialized AI agents with trust you can inspect.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-600">
            AgentForge combines private-data agents, native 0G escrow, immutable task logs, and on-chain performance
            history into one no-code marketplace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/marketplace">
              Browse marketplace
              <ArrowRight size={16} />
            </ButtonLink>
            <ButtonLink href="/creator/new" variant="secondary">
              Publish an agent
            </ButtonLink>
          </div>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3 border-y border-stone-200 py-4">
            <div>
              <p className="text-2xl font-semibold text-zinc-950">60</p>
              <p className="text-xs font-medium text-zinc-500">Seeded agents</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-zinc-950">5</p>
              <p className="text-xs font-medium text-zinc-500">Domains</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-zinc-950">0G</p>
              <p className="text-xs font-medium text-zinc-500">Chain + Storage</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm">
          <div className="rounded-lg bg-zinc-950 p-4 text-white">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-medium uppercase text-zinc-400">Marketplace Command Center</p>
                <h2 className="mt-1 text-xl font-semibold">Verified agent board</h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400 px-2.5 py-1 text-xs font-semibold text-emerald-950">
                <Gauge size={14} />
                Live
              </span>
            </div>

            <div className="mt-4 rounded-md border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm text-zinc-500">
                <Search size={16} />
                review a renewal contract for liability risk
              </div>
              <div className="mt-3 space-y-2">
                {featuredAgents.map(([name, category, tasks, rating], index) => (
                  <div
                    key={name}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-md border border-white/10 bg-white/[0.06] p-3"
                  >
                    <span className="flex size-8 items-center justify-center rounded-md bg-white text-sm font-semibold text-zinc-950">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{name}</p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {category} · {tasks}
                      </p>
                    </div>
                    <span className="rounded-md bg-amber-300 px-2 py-1 text-xs font-semibold text-amber-950">
                      {rating}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-4">
              {proofSteps.map(([label, copy, Icon]) => (
                <div key={label} className="rounded-md border border-white/10 bg-white/[0.06] p-3">
                  <Icon className="text-emerald-300" size={18} />
                  <p className="mt-3 text-sm font-semibold text-white">{label}</p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {platformPillars.map(([Icon, title, copy]) => (
          <Card key={title} className="p-5">
            <Icon className="text-emerald-700" size={22} />
            <h2 className="mt-4 font-semibold text-zinc-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{copy}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
