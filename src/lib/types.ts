export type UserRole = "BUYER" | "CREATOR";
export type AgentCategory = "FINANCE" | "LEGAL" | "MEDICAL" | "RESEARCH" | "CUSTOM";
export type TaskStatus = "PENDING" | "RUNNING" | "COMPLETE" | "FAILED" | "REFUNDED";
export type TxType =
  | "DATASET_UPLOAD"
  | "METADATA_UPLOAD"
  | "AGENT_REGISTERED"
  | "PAYMENT_DEPOSIT"
  | "TASK_SETTLE"
  | "RATING"
  | "WITHDRAW"
  | "REFUND";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProfileRecord = {
  wallet: string;
  role: UserRole;
  display_name: string;
  bio: string;
  verified: boolean;
  joined_at: string;
  updated_at: string;
};

export type AgentRecord = {
  id: string;
  on_chain_agent_id: string | null;
  creator_wallet: string;
  name: string;
  tagline: string;
  category: AgentCategory;
  input_schema: Json;
  output_format: string;
  price_wei: string;
  dataset_root: string;
  dataset_tx_hash: string | null;
  dataset_key: string | null;
  metadata_root: string;
  metadata_tx_hash: string | null;
  model_version: string;
  is_live: boolean;
  register_tx_hash: string | null;
  tasks_completed: number;
  avg_rating: number;
  accuracy_score: number;
  avg_response_ms: number;
  total_earnings_wei: string;
  created_at: string;
  updated_at: string;
};

export type TaskRecord = {
  id: string;
  chain_task_id: string;
  agent_id: string;
  on_chain_agent_id: string;
  buyer_wallet: string;
  input: Json;
  output: Json | null;
  status: TaskStatus;
  price_wei: string;
  payment_tx_hash: string | null;
  settle_tx_hash: string | null;
  rating_tx_hash: string | null;
  refund_tx_hash: string | null;
  log_root: string | null;
  log_tx_hash: string | null;
  log_key: string | null;
  rating: number | null;
  accuracy_bps: number | null;
  response_ms: number | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
  updated_at: string;
};

export type TransactionRecord = {
  id: string;
  hash: string;
  type: TxType;
  wallet: string | null;
  chain_id: number;
  explorer_url: string;
  agent_id: string | null;
  task_id: string | null;
  created_at: string;
};
