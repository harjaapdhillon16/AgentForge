import "server-only";

import {
  createPublicClient,
  createWalletClient,
  decodeEventLog,
  getAddress,
  http,
  isAddress,
  keccak256,
  stringToHex,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { agentForgeAbi } from "@/lib/contract";
import { requiredEnv, zeroGConfig } from "@/lib/env";
import { explorerTxUrl } from "@/lib/format";

export const galileo = {
  id: zeroGConfig.chainId,
  name: "0G Galileo Testnet",
  nativeCurrency: {
    name: "0G",
    symbol: "0G",
    decimals: 18,
  },
  rpcUrls: {
    default: { http: [zeroGConfig.rpcUrl] },
  },
  blockExplorers: {
    default: { name: "0G ChainScan", url: zeroGConfig.explorerBaseUrl },
  },
} as const;

export function contractAddress() {
  const address = requiredEnv("AGENTFORGE_CONTRACT_ADDRESS");
  if (!isAddress(address)) throw new Error("AGENTFORGE_CONTRACT_ADDRESS is not a valid EVM address");
  return getAddress(address);
}

export function publicClient() {
  return createPublicClient({
    chain: galileo,
    transport: http(zeroGConfig.rpcUrl),
  });
}

export function serverWalletClient() {
  const privateKey = requiredEnv("SERVER_WALLET_PRIVATE_KEY") as Hex;
  const account = privateKeyToAccount(privateKey);
  return createWalletClient({
    account,
    chain: galileo,
    transport: http(zeroGConfig.rpcUrl),
  });
}

export function chainTaskId(localTaskId: string) {
  return keccak256(stringToHex(localTaskId));
}

export async function waitForTransaction(hash: Hex) {
  return publicClient().waitForTransactionReceipt({ hash, confirmations: 1 });
}

export function decodeAgentRegistered(receipt: Awaited<ReturnType<typeof waitForTransaction>>) {
  for (const log of receipt.logs) {
    try {
      const decoded = decodeEventLog({
        abi: agentForgeAbi,
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName === "AgentRegistered") {
        return decoded.args as {
          agentId: bigint;
          creator: `0x${string}`;
          metadataRoot: Hex;
          priceWei: bigint;
          category: string;
        };
      }
    } catch {
      // Skip unrelated logs.
    }
  }
  throw new Error("AgentRegistered event not found in transaction receipt");
}

export function decodeFundsDeposited(receipt: Awaited<ReturnType<typeof waitForTransaction>>) {
  for (const log of receipt.logs) {
    try {
      const decoded = decodeEventLog({
        abi: agentForgeAbi,
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName === "FundsDeposited") {
        return decoded.args as {
          taskId: Hex;
          agentId: bigint;
          buyer: `0x${string}`;
          amount: bigint;
        };
      }
    } catch {
      // Skip unrelated logs.
    }
  }
  throw new Error("FundsDeposited event not found in transaction receipt");
}

export async function settleTaskOnChain(taskId: Hex, logRoot: Hex, accuracyBps: number) {
  const hash = await serverWalletClient().writeContract({
    address: contractAddress(),
    abi: agentForgeAbi,
    functionName: "executePayment",
    args: [taskId, logRoot, BigInt(accuracyBps)],
  });
  await waitForTransaction(hash);
  return {
    hash,
    explorerUrl: explorerTxUrl(hash),
  };
}

export async function refundTaskOnChain(taskId: Hex) {
  const hash = await serverWalletClient().writeContract({
    address: contractAddress(),
    abi: agentForgeAbi,
    functionName: "refundTask",
    args: [taskId],
  });
  await waitForTransaction(hash);
  return {
    hash,
    explorerUrl: explorerTxUrl(hash),
  };
}

export async function getAgentStats(onChainAgentId: string) {
  const [taskCount, avgRatingBps, avgAccuracyBps, earningsWei, isLive] =
    await publicClient().readContract({
      address: contractAddress(),
      abi: agentForgeAbi,
      functionName: "getAgentStats",
      args: [BigInt(onChainAgentId)],
    });

  return {
    taskCount: Number(taskCount),
    avgRating: Number(avgRatingBps) / 100,
    accuracyScore: Number(avgAccuracyBps) / 100,
    earningsWei: earningsWei.toString(),
    isLive,
  };
}
