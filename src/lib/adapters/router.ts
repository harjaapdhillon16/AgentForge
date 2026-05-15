import "server-only";

import { requiredEnv } from "@/lib/env";
import type { AgentRecord } from "@/lib/types";

type RouterMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

async function chat(messages: RouterMessage[], temperature = 0.2) {
  const response = await fetch("https://router-api.0g.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${requiredEnv("ZERO_G_ROUTER_API_KEY")}`,
    },
    body: JSON.stringify({
      model: requiredEnv("ZERO_G_ROUTER_MODEL"),
      temperature,
      messages,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message ?? "0G Router inference failed");
  }

  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("0G Router returned an empty response");
  return String(content);
}

export async function runAgentInference(agent: AgentRecord, input: unknown) {
  const startedAt = Date.now();
  const content = await chat([
    {
      role: "system",
      content: [
        `You are AgentForge agent "${agent.name}".`,
        `Category: ${agent.category}.`,
        `Specialization: ${agent.tagline}.`,
        `Return format: ${agent.output_format}.`,
        "Use a professional, concise structure. If input is insufficient, state assumptions clearly.",
      ].join("\n"),
    },
    {
      role: "user",
      content: JSON.stringify(input, null, 2),
    },
  ]);

  return {
    output: {
      summary: content,
      model: process.env.ZERO_G_ROUTER_MODEL,
    },
    responseMs: Date.now() - startedAt,
    accuracyBps: 9000,
  };
}

export async function classifyTask(taskDescription: string) {
  const content = await chat(
    [
      {
        role: "system",
        content:
          "Classify the buyer task for an agent marketplace. Return compact JSON with category FINANCE|LEGAL|MEDICAL|RESEARCH|CUSTOM and keywords string array.",
      },
      { role: "user", content: taskDescription },
    ],
    0,
  );

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("0G Router classification did not return JSON");
  return JSON.parse(jsonMatch[0]) as {
    category: "FINANCE" | "LEGAL" | "MEDICAL" | "RESEARCH" | "CUSTOM";
    keywords: string[];
  };
}
