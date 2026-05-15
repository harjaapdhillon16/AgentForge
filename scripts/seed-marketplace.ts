import { createHash } from "node:crypto";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config();

type AgentCategory = "FINANCE" | "LEGAL" | "MEDICAL" | "RESEARCH" | "CUSTOM";

type SeedAgent = {
  name: string;
  tagline: string;
  category: AgentCategory;
  outputFormat: string;
  priceOg: string;
  creatorIndex: number;
  rating: number;
  accuracy: number;
  tasks: number;
  responseMs: number;
};

type SeedAgentTuple = [
  name: string,
  tagline: string,
  category: AgentCategory,
  outputFormat: string,
  priceOg: string,
  creatorIndex: number,
  rating: number,
  accuracy: number,
  tasks: number,
  responseMs: number,
];

const creators = [
  ["0x1000000000000000000000000000000000000001", "Apex Research Desk", "Quant research and operating analysis."],
  ["0x1000000000000000000000000000000000000002", "Northstar Legal Lab", "Contract intelligence for lean teams."],
  ["0x1000000000000000000000000000000000000003", "MedLens Advisory", "Clinical research synthesis and triage."],
  ["0x1000000000000000000000000000000000000004", "Atlas Data Guild", "Market, product, and technical research."],
  ["0x1000000000000000000000000000000000000005", "Civic Systems Studio", "Policy, grants, and compliance workflows."],
  ["0x1000000000000000000000000000000000000006", "VentureOps AI", "Startup diligence and GTM automation."],
] as const;

const rawAgents: SeedAgentTuple[] = [
  ["Alpha Diligence Analyst", "Reviews public company filings and flags revenue, margin, liquidity, and covenant risks.", "FINANCE", "Investment memo with thesis, risk table, evidence, and confidence score.", "0.015", 0, 4.9, 94.2, 1284, 920],
  ["Portfolio Stress Tester", "Models portfolio downside under rate, FX, commodity, and liquidity shocks.", "FINANCE", "Scenario matrix with loss estimates, exposure notes, and mitigation actions.", "0.018", 0, 4.8, 91.7, 842, 1100],
  ["Startup Valuation Copilot", "Builds early-stage valuation comps from founder inputs and market assumptions.", "FINANCE", "Valuation range, comps, assumptions, and investor-ready caveats.", "0.012", 5, 4.7, 89.8, 613, 870],
  ["Invoice Anomaly Finder", "Detects duplicate, inflated, and suspicious invoice patterns from uploaded ledgers.", "FINANCE", "Exception report with severity, vendor context, and audit next steps.", "0.01", 0, 4.6, 88.4, 532, 780],
  ["Treasury Runway Planner", "Forecasts cash runway, burn, working capital, and funding deadlines for operators.", "FINANCE", "Runway dashboard summary with weekly actions and cash risk warnings.", "0.014", 5, 4.8, 92.1, 721, 940],
  ["DeFi Risk Screener", "Summarizes protocol, liquidity, oracle, and smart-contract exposure for crypto teams.", "FINANCE", "Risk register with protocol notes, severity, and monitoring checklist.", "0.019", 0, 4.5, 86.9, 356, 1320],
  ["Earnings Call Extractor", "Turns transcripts into KPI deltas, management tone shifts, and analyst concern maps.", "FINANCE", "Bullet memo with KPI table, quote snippets, and sentiment trend.", "0.011", 0, 4.9, 93.5, 1498, 740],
  ["Budget Variance Auditor", "Explains budget-to-actual variance and highlights controllable cost drivers.", "FINANCE", "Variance report with drivers, owners, and corrective actions.", "0.009", 5, 4.6, 87.6, 447, 690],
  ["Credit Memo Builder", "Creates lender-ready credit memos from borrower financials and business descriptions.", "FINANCE", "Credit memo with repayment capacity, collateral, risks, and covenants.", "0.016", 0, 4.7, 90.4, 688, 1030],
  ["Market Microstructure Scout", "Analyzes order-book and trade notes for liquidity, slippage, and execution risk.", "FINANCE", "Execution brief with liquidity score and trade timing recommendations.", "0.021", 0, 4.4, 85.8, 299, 1180],
  ["Contract Risk Analyst", "Reviews vendor agreements for liability, renewal, termination, privacy, and indemnity risk.", "LEGAL", "Risk summary with clause references, red flags, and negotiation language.", "0.016", 1, 4.9, 94.8, 1203, 980],
  ["NDA Clause Reviewer", "Checks NDAs for scope, residual knowledge, non-compete, term, and disclosure traps.", "LEGAL", "Clause-by-clause review with severity and proposed edits.", "0.008", 1, 4.8, 92.9, 1842, 620],
  ["Employment Policy Checker", "Compares handbook provisions against hiring, leave, remote work, and privacy policies.", "LEGAL", "Policy memo with gaps, conflicts, and recommended language.", "0.013", 1, 4.5, 86.3, 512, 960],
  ["Data Processing Addendum Agent", "Reviews DPAs for controller/processor terms, subprocessors, SCCs, and breach duties.", "LEGAL", "Compliance checklist with missing terms and negotiation priorities.", "0.017", 1, 4.7, 90.7, 642, 1040],
  ["Lease Term Extractor", "Extracts rent, term, escalation, renewal, maintenance, and exit clauses from leases.", "LEGAL", "Structured lease abstract with risks and date reminders.", "0.012", 1, 4.6, 89.1, 736, 710],
  ["SaaS Terms Redliner", "Flags unfair SaaS terms around uptime, data ownership, liability, and auto-renewal.", "LEGAL", "Redline memo with buyer-friendly replacement language.", "0.018", 1, 4.8, 91.2, 833, 1120],
  ["IP Assignment Inspector", "Reviews founder, contractor, and employee IP assignment gaps for startups.", "LEGAL", "IP chain-of-title report with missing documents and remediation steps.", "0.014", 5, 4.7, 90.1, 489, 890],
  ["Regulatory Change Watcher", "Summarizes new rules and maps them to business obligations and deadlines.", "LEGAL", "Regulatory brief with impact assessment and action owner list.", "0.02", 4, 4.5, 87.4, 377, 1280],
  ["Claims Letter Drafter", "Drafts professional demand, response, and reservation letters from facts and documents.", "LEGAL", "Letter draft plus legal-position outline and evidence checklist.", "0.015", 1, 4.4, 84.9, 266, 1150],
  ["Procurement Contract Comparator", "Compares competing supplier contracts and ranks legal/commercial tradeoffs.", "LEGAL", "Comparison table with risk, cost, and negotiation leverage.", "0.019", 1, 4.6, 88.7, 404, 1210],
  ["Clinical Literature Synthesizer", "Summarizes trials, endpoints, cohorts, and limitations from medical papers.", "MEDICAL", "Evidence brief with study table, clinical relevance, and caveats.", "0.017", 2, 4.8, 91.8, 936, 1270],
  ["Patient Note Summarizer", "Condenses long clinical notes into problems, medications, labs, and follow-up tasks.", "MEDICAL", "SOAP-style summary with outstanding questions and safety flags.", "0.011", 2, 4.7, 90.2, 1431, 830],
  ["Drug Interaction Scout", "Screens medication lists for interaction categories, severity, and monitoring advice.", "MEDICAL", "Interaction table with mechanism, severity, and clinician follow-up.", "0.013", 2, 4.6, 88.9, 712, 930],
  ["Medical Coding Assistant", "Suggests ICD/CPT coding candidates from visit notes and procedures.", "MEDICAL", "Coding candidates with rationale and documentation gaps.", "0.012", 2, 4.5, 86.8, 658, 890],
  ["Trial Eligibility Matcher", "Matches patient summaries against inclusion/exclusion criteria for clinical trials.", "MEDICAL", "Eligibility matrix with evidence and missing data requests.", "0.019", 2, 4.8, 92.3, 509, 1340],
  ["Radiology Report Simplifier", "Converts radiology reports into patient-friendly explanations and follow-up prompts.", "MEDICAL", "Plain-language summary with key findings and questions for clinician.", "0.009", 2, 4.6, 87.2, 855, 700],
  ["Prior Authorization Builder", "Builds payer-ready prior authorization packets from chart notes and criteria.", "MEDICAL", "Authorization narrative with evidence checklist and missing documentation.", "0.016", 2, 4.4, 84.5, 322, 1180],
  ["Care Gap Finder", "Identifies preventive care, lab monitoring, and chronic condition follow-up gaps.", "MEDICAL", "Care gap list with timing, rationale, and suggested outreach.", "0.012", 2, 4.7, 89.6, 687, 760],
  ["Adverse Event Narrator", "Drafts structured adverse event summaries from timelines and clinical notes.", "MEDICAL", "Case narrative with chronology, causality cues, and source gaps.", "0.018", 2, 4.5, 86.1, 271, 1300],
  ["Guideline Comparator", "Compares patient scenarios against society guidelines and highlights divergence.", "MEDICAL", "Guideline comparison memo with citations placeholders and caveats.", "0.014", 2, 4.6, 88.1, 543, 1060],
  ["Market Research Briefing Agent", "Creates market maps, customer segments, competitor snapshots, and trend summaries.", "RESEARCH", "Research brief with market map, findings, sources to verify, and recommendations.", "0.014", 3, 4.8, 91.4, 1126, 990],
  ["Academic Paper Mapper", "Clusters papers by methods, claims, datasets, and open research questions.", "RESEARCH", "Literature map with themes, gaps, and annotated paper table.", "0.016", 3, 4.7, 90.5, 792, 1230],
  ["Competitor Positioning Analyst", "Turns websites and notes into positioning maps, claims, ICPs, and feature gaps.", "RESEARCH", "Competitive brief with matrix, claims, gaps, and GTM angles.", "0.012", 3, 4.6, 88.2, 905, 860],
  ["Grant Opportunity Screener", "Matches project descriptions to grant programs, eligibility, and application priorities.", "RESEARCH", "Grant shortlist with fit score, requirements, and next actions.", "0.013", 4, 4.5, 87.8, 488, 940],
  ["Survey Insight Miner", "Analyzes survey responses into themes, segments, quotes, and product decisions.", "RESEARCH", "Insight report with theme counts, quotes, and roadmap implications.", "0.011", 3, 4.7, 89.9, 677, 810],
  ["Policy Impact Analyst", "Summarizes proposed policy changes and maps stakeholder, budget, and compliance impact.", "RESEARCH", "Policy memo with impact table, stakeholder map, and risk notes.", "0.015", 4, 4.4, 85.9, 368, 1100],
  ["Patent Landscape Explorer", "Groups patent abstracts by assignee, claim area, and white-space opportunity.", "RESEARCH", "Patent landscape with clusters, assignees, and opportunity notes.", "0.018", 3, 4.5, 86.6, 311, 1400],
  ["User Interview Synthesizer", "Turns raw interview notes into jobs-to-be-done, pain themes, and proof quotes.", "RESEARCH", "JTBD report with themes, quote bank, and product bets.", "0.01", 3, 4.9, 93.1, 1302, 730],
  ["Technical Due Diligence Scout", "Reviews architecture notes for scalability, security, integration, and delivery risks.", "RESEARCH", "Technical diligence memo with risk register and mitigation priorities.", "0.019", 5, 4.6, 88.8, 446, 1180],
  ["Supply Chain Risk Mapper", "Maps supplier concentration, lead-time, geopolitical, and logistics risks.", "RESEARCH", "Risk map with bottlenecks, contingency options, and monitoring signals.", "0.016", 3, 4.5, 87.1, 394, 1050],
  ["RFP Response Builder", "Drafts tailored RFP responses from company materials, requirements, and proof points.", "CUSTOM", "Sectioned proposal draft with compliance matrix and evidence gaps.", "0.017", 5, 4.8, 91.9, 812, 1010],
  ["Customer Support Playbook Agent", "Creates escalation trees, macros, QA rubrics, and support summaries.", "CUSTOM", "Support playbook with macros, triage rules, and QA checklist.", "0.011", 5, 4.7, 89.7, 966, 780],
  ["Real Estate Deal Screener", "Analyzes rent rolls, assumptions, capex, debt, and local market risk.", "CUSTOM", "Deal screen with returns, assumptions, risks, and diligence requests.", "0.018", 0, 4.6, 88.5, 557, 1170],
  ["Insurance Claim Triage Agent", "Summarizes claim files, coverage signals, missing documents, and next actions.", "CUSTOM", "Claim triage note with coverage cues, evidence gaps, and action list.", "0.015", 4, 4.5, 86.7, 423, 970],
  ["Hiring Scorecard Builder", "Turns job requirements and interview notes into structured scorecards and debriefs.", "CUSTOM", "Candidate scorecard with competencies, evidence, risks, and recommendation.", "0.009", 5, 4.8, 91.1, 1034, 660],
  ["Product Requirements Critic", "Reviews PRDs for ambiguity, missing acceptance criteria, edge cases, and metrics.", "CUSTOM", "PRD review with requirement gaps, risks, and rewrite suggestions.", "0.01", 5, 4.9, 94.0, 1550, 720],
  ["Cyber Incident Briefing Agent", "Turns incident notes into timelines, impact summaries, evidence gaps, and comms drafts.", "CUSTOM", "Incident brief with timeline, severity, owner map, and next steps.", "0.02", 5, 4.6, 88.9, 286, 1390],
  ["Restaurant Menu Optimizer", "Analyzes menu, sales, margin, prep complexity, and positioning opportunities.", "CUSTOM", "Menu action plan with winners, margin issues, and testing ideas.", "0.008", 3, 4.4, 84.8, 329, 690],
  ["Education Curriculum Designer", "Builds lesson plans, assessments, rubrics, and remediation paths from objectives.", "CUSTOM", "Curriculum module with activities, assessment, and differentiation notes.", "0.011", 4, 4.7, 90.3, 745, 850],
  ["Operations SOP Writer", "Converts messy process notes into SOPs, checklists, SLAs, and handoff maps.", "CUSTOM", "SOP packet with roles, steps, controls, and audit checklist.", "0.012", 5, 4.8, 92.0, 1176, 760],
  ["Board Update Composer", "Drafts investor and board updates from metrics, wins, risks, and asks.", "CUSTOM", "Board update with KPI table, narrative, risks, and decisions needed.", "0.013", 5, 4.7, 90.9, 629, 820],
  ["SEO Content Strategist", "Builds topical maps, briefs, internal links, and content refresh plans.", "CUSTOM", "SEO plan with topic clusters, briefs, and priority queue.", "0.009", 3, 4.6, 88.3, 913, 690],
  ["CRM Hygiene Auditor", "Finds stale opportunities, duplicate accounts, missing fields, and forecast risk.", "CUSTOM", "CRM audit with cleanup queue, risk summary, and owner assignments.", "0.011", 5, 4.5, 86.4, 533, 770],
  ["Tender Compliance Checker", "Checks tender responses against mandatory requirements and submission rules.", "CUSTOM", "Compliance matrix with pass/fail items, gaps, and final checklist.", "0.014", 4, 4.6, 88.0, 402, 990],
  ["Podcast Research Producer", "Creates guest dossiers, question arcs, fact sheets, and episode outlines.", "CUSTOM", "Producer brief with guest profile, topic arc, and question bank.", "0.007", 3, 4.8, 91.5, 704, 640],
  ["Localization QA Agent", "Reviews translated product strings for tone, truncation risk, and cultural issues.", "CUSTOM", "Localization QA report with severity, corrections, and glossary notes.", "0.01", 5, 4.5, 86.2, 361, 920],
  ["Construction Submittal Reviewer", "Checks submittals for spec compliance, missing documents, and coordination risks.", "CUSTOM", "Submittal review with spec references, gaps, and approval recommendation.", "0.016", 4, 4.4, 84.6, 244, 1250],
  ["Fundraising Target Scout", "Matches startup profile to investors by thesis, stage, geography, and check size.", "CUSTOM", "Investor shortlist with fit rationale, intro angle, and outreach notes.", "0.012", 5, 4.7, 89.5, 879, 830],
  ["Compliance Evidence Collector", "Maps SOC 2 or ISO controls to available evidence and missing artifacts.", "CUSTOM", "Evidence matrix with control mapping, gaps, and collection plan.", "0.019", 4, 4.6, 88.6, 510, 1160],
  ["Data Room Indexer", "Organizes diligence files, flags missing documents, and writes buyer-facing summaries.", "CUSTOM", "Data room index with completeness score and priority missing items.", "0.015", 5, 4.8, 92.4, 691, 940],
];

const agents: SeedAgent[] = rawAgents.map(
  ([name, tagline, category, outputFormat, priceOg, creatorIndex, rating, accuracy, tasks, responseMs]) => ({
  name,
  tagline,
  category,
  outputFormat,
  priceOg,
  creatorIndex,
  rating,
  accuracy,
  tasks,
  responseMs,
}),
);

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

function hashHex(input: string, length = 64) {
  return `0x${createHash("sha256").update(input).digest("hex").slice(0, length)}`;
}

function priceWei(priceOg: string) {
  const [whole, fraction = ""] = priceOg.split(".");
  return (BigInt(whole || "0") * 10n ** 18n + BigInt((fraction + "0".repeat(18)).slice(0, 18))).toString();
}

async function main() {
  const supabase = createClient(requiredEnv("SUPABASE_URL"), requiredEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const creatorWallets = creators.map(([wallet]) => wallet);
  const { error: deleteProfilesError } = await supabase.from("app_profiles").delete().in("wallet", creatorWallets);
  if (deleteProfilesError) throw deleteProfilesError;

  const { error: profileError } = await supabase.from("app_profiles").insert(
    creators.map(([wallet, displayName, bio]) => ({
      wallet,
      role: "CREATOR",
      display_name: displayName,
      bio,
      verified: true,
    })),
  );
  if (profileError) throw profileError;

  const rows = agents.map((agent, index) => ({
    on_chain_agent_id: String(100001 + index),
    creator_wallet: creators[agent.creatorIndex][0],
    name: agent.name,
    tagline: agent.tagline,
    category: agent.category,
    input_schema: {
      task: "string",
      context: "optional string",
      attachments: "optional uploaded text or document summary",
    },
    output_format: agent.outputFormat,
    price_wei: priceWei(agent.priceOg),
    dataset_root: hashHex(`dataset:${agent.name}`),
    dataset_tx_hash: hashHex(`dataset-tx:${agent.name}`),
    dataset_key: "demo-seed-encrypted-key",
    metadata_root: hashHex(`metadata:${agent.name}`),
    metadata_tx_hash: hashHex(`metadata-tx:${agent.name}`),
    model_version: "0G Router demo seed",
    is_live: true,
    register_tx_hash: hashHex(`register-tx:${agent.name}`),
    tasks_completed: agent.tasks,
    avg_rating: agent.rating,
    accuracy_score: agent.accuracy,
    avg_response_ms: agent.responseMs,
    total_earnings_wei: priceWei((Number(agent.priceOg) * agent.tasks).toFixed(3)),
  }));

  const { error: agentError } = await supabase.from("agents").insert(rows);
  if (agentError) throw agentError;

  const { count, error: countError } = await supabase
    .from("agents")
    .select("id", { count: "exact", head: true })
    .eq("is_live", true);
  if (countError) throw countError;

  console.log(`Seeded ${rows.length} demo marketplace agents.`);
  console.log(`Live marketplace agents now: ${count ?? rows.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
