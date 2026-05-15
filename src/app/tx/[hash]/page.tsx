import { ExternalLink } from "lucide-react";
import { explorerTxUrl, truncateMiddle } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function TxPage({ params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  return (
    <Card className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold text-zinc-950">0G transaction</h1>
      <p className="mt-2 text-sm text-zinc-600">{truncateMiddle(hash, 12, 10)}</p>
      <ButtonLink href={explorerTxUrl(hash)} className="mt-6" target="_blank">
        Open in 0G ChainScan
        <ExternalLink size={16} />
      </ButtonLink>
    </Card>
  );
}
