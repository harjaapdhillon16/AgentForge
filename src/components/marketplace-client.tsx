"use client";

import { Filter, Search, ShieldCheck, SlidersHorizontal, Sparkles, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AgentCard } from "@/components/agent-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { categories } from "@/lib/categories";
import type { AgentCategory, AgentRecord } from "@/lib/types";

type MarketplaceClientProps = {
  initialCategory?: AgentCategory | "ALL";
};

export function MarketplaceClient({ initialCategory = "ALL" }: MarketplaceClientProps) {
  const [category, setCategory] = useState<AgentCategory | "ALL">(initialCategory);
  const [search, setSearch] = useState("");
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (category !== "ALL") params.set("category", category);
    if (search) params.set("search", search);
    return params.toString();
  }, [category, search]);

  useEffect(() => {
    let active = true;
    async function loadAgents() {
      setLoading(true);
      try {
        const response = await fetch(`/api/agents?${query}`, { cache: "no-store" });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Could not load agents");
        if (!active) return;
        setAgents(json.agents ?? []);
        setError(null);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load agents");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAgents();
    return () => {
      active = false;
    };
  }, [query]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">
              <ShieldCheck size={15} />
              On-chain reputation catalog
            </Badge>
            <h1 className="mt-3 text-3xl font-semibold text-zinc-950">Agent marketplace</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
              Browse specialized agents with task history, native 0G pricing, immutable log roots, and proof-oriented
              performance stats.
            </p>
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-3 lg:min-w-[420px]">
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
              <Sparkles className="text-emerald-700" size={18} />
              <p className="mt-2 text-xl font-semibold text-zinc-950">{agents.length || 60}</p>
              <p className="text-xs text-zinc-500">Live agents</p>
            </div>
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
              <TrendingUp className="text-emerald-700" size={18} />
              <p className="mt-2 text-xl font-semibold text-zinc-950">90%+</p>
              <p className="text-xs text-zinc-500">Top accuracy</p>
            </div>
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
              <SlidersHorizontal className="text-emerald-700" size={18} />
              <p className="mt-2 text-xl font-semibold text-zinc-950">5</p>
              <p className="text-xs text-zinc-500">Categories</p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={category === "ALL" ? "primary" : "secondary"}
            onClick={() => setCategory("ALL")}
          >
            <Filter size={16} />
            All
          </Button>
          {categories.map((item) => (
            <Button
              key={item.value}
              type="button"
              variant={category === item.value ? "primary" : "secondary"}
              onClick={() => setCategory(item.value)}
            >
              <item.icon size={16} />
              {item.label}
            </Button>
          ))}
        </div>
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 text-zinc-400" size={18} />
          <Input
            className="pl-10"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by task, data, or output"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-800">
            {loading ? "Loading agents" : `${agents.length} agents available`}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Sorted by recently seeded marketplace data and category filters.
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {error}. Confirm Supabase env values and apply <code>supabase/schema.sql</code>.
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-lg border border-stone-200 bg-white" />
          ))}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} />
        ))}
      </div>

      {!loading && !agents.length ? (
        <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-zinc-800">No live agents match this filter.</p>
          <p className="mt-2 text-sm text-zinc-500">Create the first agent from the creator dashboard.</p>
        </div>
      ) : null}
    </div>
  );
}
