import { z } from "zod";
import { jsonOk, withApiError } from "@/lib/api";
import { classifyTask } from "@/lib/adapters/router";
import { supabaseAdmin } from "@/lib/db";
import { assertSupabase } from "@/lib/server-records";
import type { AgentRecord } from "@/lib/types";

const matchingSchema = z.object({
  taskDescription: z.string().min(8).max(2000),
});

function scoreAgent(agent: AgentRecord, category: string, keywords: string[]) {
  let score = 0;
  if (agent.category === category) score += 40;
  const haystack = `${agent.name} ${agent.tagline} ${agent.output_format}`.toLowerCase();
  for (const keyword of keywords) {
    if (haystack.includes(keyword.toLowerCase())) score += 8;
  }
  score += Math.min(agent.tasks_completed, 50) * 0.4;
  score += agent.avg_rating * 8;
  score += agent.accuracy_score * 0.1;
  return score;
}

export async function POST(request: Request) {
  return withApiError(async () => {
    const { taskDescription } = matchingSchema.parse(await request.json());
    const classification = await classifyTask(taskDescription);
    const { data, error } = await supabaseAdmin().from("agents").select("*").eq("is_live", true);
    const agents = assertSupabase((data ?? []) as AgentRecord[], error);

    const matches = agents
      .map((agent) => ({
        agent,
        score: scoreAgent(agent, classification.category, classification.keywords),
        reason:
          agent.category === classification.category
            ? `Strong ${classification.category.toLowerCase()} fit with verified on-chain history.`
            : `Related capabilities matched ${classification.keywords.slice(0, 3).join(", ")}.`,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return jsonOk({ classification, matches });
  });
}
