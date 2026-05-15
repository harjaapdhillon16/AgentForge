import { ArrowUpRight, CheckCircle2, Clock3, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categoryLabel } from "@/lib/categories";
import { formatOg, formatRating } from "@/lib/format";
import type { AgentRecord } from "@/lib/types";

export function AgentCard({ agent }: { agent: AgentRecord }) {
  return (
    <Card className="flex h-full flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{categoryLabel(agent.category)}</Badge>
            {agent.is_live ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 size={14} />
                Live
              </span>
            ) : null}
          </div>
          <h3 className="mt-3 text-lg font-semibold text-zinc-950">{agent.name}</h3>
        </div>
        <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700">
          {formatOg(agent.price_wei)}
        </span>
      </div>
      <p className="line-clamp-3 text-sm leading-6 text-zinc-600">{agent.tagline}</p>
      <div className="grid grid-cols-3 gap-2 border-y border-zinc-100 py-3 text-sm">
        <span className="flex items-center gap-1 text-zinc-600">
          <Star size={15} className="text-amber-500" />
          {formatRating(agent.avg_rating)}
        </span>
        <span className="text-zinc-600">{agent.tasks_completed} tasks</span>
        <span className="flex items-center gap-1 text-zinc-600">
          <Clock3 size={15} />
          {agent.avg_response_ms || 0}ms
        </span>
      </div>
      <ButtonLink href={`/agent/${agent.id}`} variant="secondary" className="mt-auto w-full">
        View profile
        <ArrowUpRight size={16} />
      </ButtonLink>
    </Card>
  );
}
