import { ArrowUpRight, CheckCircle2, Clock3, ShieldCheck, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categories, categoryLabel } from "@/lib/categories";
import { formatOg, formatRating } from "@/lib/format";
import type { AgentRecord } from "@/lib/types";

export function AgentCard({ agent }: { agent: AgentRecord }) {
  const category = categories.find((item) => item.value === agent.category);
  const Icon = category?.icon ?? ShieldCheck;
  const score = Math.max(0, Math.min(100, agent.accuracy_score || 0));

  return (
    <Card className="group relative flex h-full min-h-[310px] flex-col overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-[0_14px_34px_rgba(24,24,27,0.08)]">
      <div className="absolute inset-x-0 top-0 h-1 bg-emerald-700" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>
              <Icon size={14} />
              {categoryLabel(agent.category)}
            </Badge>
            {agent.is_live ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 size={14} />
                Live
              </span>
            ) : null}
          </div>
          <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-6 text-zinc-950">{agent.name}</h3>
        </div>
        <span className="shrink-0 rounded-md bg-zinc-950 px-2.5 py-1.5 text-xs font-semibold text-white">
          {formatOg(agent.price_wei)}
        </span>
      </div>
      <p className="line-clamp-3 text-sm leading-6 text-zinc-600">{agent.tagline}</p>

      <div className="mt-auto space-y-4">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>Verified accuracy</span>
            <span className="text-zinc-900">{score.toFixed(1)}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-emerald-700" style={{ width: `${score}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-y border-stone-100 py-3 text-sm">
          <span className="flex items-center gap-1 text-zinc-600">
            <Star size={15} className="text-amber-500" />
            {formatRating(agent.avg_rating)}
          </span>
          <span className="text-zinc-600">{agent.tasks_completed.toLocaleString()} tasks</span>
          <span className="flex items-center gap-1 text-zinc-600">
            <Clock3 size={15} />
            {agent.avg_response_ms || 0}ms
          </span>
        </div>
        <ButtonLink href={`/agent/${agent.id}`} variant="secondary" className="w-full">
          View profile
          <ArrowUpRight size={16} />
        </ButtonLink>
      </div>
    </Card>
  );
}
