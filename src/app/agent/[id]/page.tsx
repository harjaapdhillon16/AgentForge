import { AgentProfileClient } from "@/components/agent-profile-client";

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AgentProfileClient id={id} />;
}
