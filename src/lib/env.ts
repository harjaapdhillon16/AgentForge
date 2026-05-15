export class MissingEnvError extends Error {
  constructor(name: string) {
    super(`Missing required environment variable: ${name}`);
    this.name = "MissingEnvError";
  }
}

export function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new MissingEnvError(name);
  }
  return value;
}

export function optionalEnv(name: string, fallback: string) {
  return process.env[name] || fallback;
}

export const zeroGConfig = {
  chainId: Number(optionalEnv("ZERO_G_CHAIN_ID", "16602")),
  rpcUrl: optionalEnv("ZERO_G_RPC_URL", "https://evmrpc-testnet.0g.ai"),
  explorerBaseUrl: "https://chainscan-galileo.0g.ai",
  storageIndexer: optionalEnv(
    "ZERO_G_STORAGE_INDEXER",
    "https://indexer-storage-testnet-turbo.0g.ai",
  ),
};
