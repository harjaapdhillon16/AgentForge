import { jsonOk, withApiError } from "@/lib/api";
import { contractAddress } from "@/lib/adapters/chain";
import { zeroGConfig } from "@/lib/env";

export async function GET() {
  return withApiError(async () =>
    jsonOk({
      chainId: zeroGConfig.chainId,
      rpcUrl: zeroGConfig.rpcUrl,
      explorerBaseUrl: zeroGConfig.explorerBaseUrl,
      contractAddress: contractAddress(),
    }),
  );
}
