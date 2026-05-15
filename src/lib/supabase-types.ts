import type {
  AgentCategory,
  AgentRecord,
  Json,
  ProfileRecord,
  TaskRecord,
  TaskStatus,
  TransactionRecord,
  TxType,
  UserRole,
} from "@/lib/types";

export type Database = {
  public: {
    Tables: {
      app_profiles: {
        Row: ProfileRecord;
        Insert: Partial<ProfileRecord> & Pick<ProfileRecord, "wallet" | "role" | "display_name">;
        Update: Partial<ProfileRecord>;
      };
      auth_nonces: {
        Row: {
          wallet: string;
          nonce: string;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          wallet: string;
          nonce: string;
          expires_at: string;
        };
        Update: {
          nonce?: string;
          expires_at?: string;
        };
      };
      agents: {
        Row: AgentRecord;
        Insert: Partial<AgentRecord> &
          Pick<
            AgentRecord,
            | "creator_wallet"
            | "name"
            | "tagline"
            | "category"
            | "input_schema"
            | "output_format"
            | "price_wei"
            | "dataset_root"
            | "metadata_root"
          >;
        Update: Partial<AgentRecord>;
      };
      tasks: {
        Row: TaskRecord;
        Insert: Partial<TaskRecord> &
          Pick<
            TaskRecord,
            "chain_task_id" | "agent_id" | "on_chain_agent_id" | "buyer_wallet" | "input" | "price_wei"
          >;
        Update: Partial<TaskRecord>;
      };
      transactions: {
        Row: TransactionRecord;
        Insert: Partial<TransactionRecord> &
          Pick<TransactionRecord, "hash" | "type" | "chain_id" | "explorer_url">;
        Update: Partial<TransactionRecord>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      agent_category: AgentCategory;
      task_status: TaskStatus;
      tx_type: TxType;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type SupabaseJson = Json;
