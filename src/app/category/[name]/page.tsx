import { MarketplaceClient } from "@/components/marketplace-client";
import type { AgentCategory } from "@/lib/types";

export default async function CategoryPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return <MarketplaceClient initialCategory={name.toUpperCase() as AgentCategory} />;
}
