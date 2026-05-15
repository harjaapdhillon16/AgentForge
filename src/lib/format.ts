import { formatEther, parseEther } from "viem";

export function truncateMiddle(value?: string | null, head = 6, tail = 4) {
  if (!value) return "Not set";
  if (value.length <= head + tail + 3) return value;
  return `${value.slice(0, head)}...${value.slice(-tail)}`;
}

export function explorerTxUrl(hash: string) {
  return `https://chainscan-galileo.0g.ai/tx/${hash}`;
}

export function explorerAddressUrl(address: string) {
  return `https://chainscan-galileo.0g.ai/address/${address}`;
}

export function formatOg(wei?: string | bigint | null) {
  if (wei === undefined || wei === null || wei === "") return "0 0G";
  return `${Number(formatEther(BigInt(wei))).toLocaleString(undefined, {
    maximumFractionDigits: 4,
  })} 0G`;
}

export function parseOgToWei(value: string) {
  return parseEther(value || "0").toString();
}

export function formatPercent(value: number) {
  return `${Math.round(value * 10) / 10}%`;
}

export function formatRating(value: number) {
  return value ? value.toFixed(1) : "New";
}
