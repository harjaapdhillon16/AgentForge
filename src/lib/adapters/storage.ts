import "server-only";

import { randomBytes, createCipheriv } from "node:crypto";
import { ethers } from "ethers";
import { requiredEnv, zeroGConfig } from "@/lib/env";

type UploadResult = {
  rootHash: `0x${string}`;
  txHash?: `0x${string}`;
};

export type EncryptedEnvelope = {
  version: 1;
  algorithm: "aes-256-gcm";
  iv: string;
  authTag: string;
  ciphertext: string;
};

export function encryptBuffer(buffer: Buffer) {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const envelope: EncryptedEnvelope = {
    version: 1,
    algorithm: "aes-256-gcm",
    iv: iv.toString("base64url"),
    authTag: authTag.toString("base64url"),
    ciphertext: ciphertext.toString("base64url"),
  };

  return {
    key: key.toString("base64url"),
    bytes: Buffer.from(JSON.stringify(envelope)),
  };
}

export async function uploadBytesToZeroG(bytes: Uint8Array): Promise<UploadResult> {
  const { Indexer, MemData } = await import("@0gfoundation/0g-storage-ts-sdk");
  const provider = new ethers.JsonRpcProvider(zeroGConfig.rpcUrl);
  const signer = new ethers.Wallet(requiredEnv("SERVER_WALLET_PRIVATE_KEY"), provider);
  const indexer = new Indexer(zeroGConfig.storageIndexer);
  const memData = new MemData(bytes);

  const [, treeErr] = await memData.merkleTree();
  if (treeErr !== null) {
    throw new Error(`0G merkle tree error: ${treeErr}`);
  }

  const [tx, uploadErr] = await indexer.upload(memData, zeroGConfig.rpcUrl, signer);
  if (uploadErr !== null) {
    throw new Error(`0G storage upload error: ${uploadErr}`);
  }

  if ("rootHash" in tx) {
    return { rootHash: tx.rootHash as `0x${string}`, txHash: tx.txHash as `0x${string}` };
  }

  return {
    rootHash: tx.rootHashes[0] as `0x${string}`,
    txHash: tx.txHashes[0] as `0x${string}`,
  };
}

export async function uploadJsonToZeroG(value: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(value, null, 2));
  return uploadBytesToZeroG(bytes);
}

export async function uploadEncryptedJsonToZeroG(value: unknown) {
  const encrypted = encryptBuffer(Buffer.from(JSON.stringify(value)));
  const uploaded = await uploadBytesToZeroG(encrypted.bytes);
  return {
    ...uploaded,
    key: encrypted.key,
  };
}
