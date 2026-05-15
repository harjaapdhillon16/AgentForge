import { BriefcaseBusiness, FileText, FlaskConical, Gavel, HeartPulse } from "lucide-react";
import type { AgentCategory } from "@/lib/types";

export const categories: Array<{
  value: AgentCategory;
  label: string;
  description: string;
  icon: typeof BriefcaseBusiness;
}> = [
  {
    value: "FINANCE",
    label: "Finance",
    description: "Diligence, portfolio analysis, market summaries, and risk review.",
    icon: BriefcaseBusiness,
  },
  {
    value: "LEGAL",
    label: "Legal",
    description: "Contract review, clause extraction, compliance summaries, and redlines.",
    icon: Gavel,
  },
  {
    value: "MEDICAL",
    label: "Medical",
    description: "Clinical literature review, patient note summarization, and research support.",
    icon: HeartPulse,
  },
  {
    value: "RESEARCH",
    label: "Research",
    description: "Competitive intelligence, paper synthesis, and structured reports.",
    icon: FlaskConical,
  },
  {
    value: "CUSTOM",
    label: "Custom",
    description: "Specialized agents with proprietary workflows and private datasets.",
    icon: FileText,
  },
];

export function categoryLabel(category: AgentCategory | string) {
  return categories.find((item) => item.value === category)?.label ?? "Custom";
}
