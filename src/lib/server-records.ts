import { getAddress } from "viem";
import { supabaseAdmin } from "@/lib/db";
import type { AgentRecord, TaskRecord, UserRole } from "@/lib/types";

export function assertSupabase<T>(data: T, error: { message: string } | null) {
  if (error) throw new Error(error.message);
  return data;
}

export async function ensureProfile(wallet: string, role: UserRole, displayName?: string) {
  const normalized = getAddress(wallet);
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from("app_profiles")
    .upsert(
      {
        wallet: normalized,
        role,
        display_name: displayName || `${normalized.slice(0, 6)}...${normalized.slice(-4)}`,
      },
      { onConflict: "wallet" },
    )
    .select("*")
    .single();

  return assertSupabase(data, error);
}

export async function getAgentOrThrow(id: string) {
  const supabase = supabaseAdmin();
  const byId = await supabase.from("agents").select("*").eq("id", id).maybeSingle();
  if (byId.error) throw new Error(byId.error.message);
  if (byId.data) return byId.data as AgentRecord;

  const byChainId = await supabase.from("agents").select("*").eq("on_chain_agent_id", id).maybeSingle();
  if (byChainId.error) throw new Error(byChainId.error.message);
  if (!byChainId.data) throw new Error("Agent not found");
  return byChainId.data as AgentRecord;
}

export async function getTaskOrThrow(id: string) {
  const { data, error } = await supabaseAdmin().from("tasks").select("*").eq("id", id).single();
  return assertSupabase(data as TaskRecord, error);
}
