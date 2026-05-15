import { getAddress, isHex } from "viem";
import { z } from "zod";
import { jsonError, jsonOk, withApiError } from "@/lib/api";
import { contractAddress } from "@/lib/adapters/chain";
import { zeroGConfig } from "@/lib/env";
import { explorerTxUrl, parseOgToWei } from "@/lib/format";
import { getSession } from "@/lib/session";
import { assertSupabase, ensureProfile } from "@/lib/server-records";
import { supabaseAdmin } from "@/lib/db";
import { encryptBuffer, uploadBytesToZeroG, uploadJsonToZeroG } from "@/lib/adapters/storage";

const prepareAgentSchema = z.object({
  creatorWallet: z.string(),
  name: z.string().min(2).max(80),
  tagline: z.string().min(8).max(180),
  category: z.enum(["FINANCE", "LEGAL", "MEDICAL", "RESEARCH", "CUSTOM"]),
  inputSchema: z.string().default("{}"),
  outputFormat: z.string().min(4).max(400),
  priceOg: z.string().min(1),
});

export async function POST(request: Request) {
  return withApiError(async () => {
    const session = await getSession();
    if (!session) return jsonError("Sign in before creating an agent", 401);

    const formData = await request.formData();
    const fields = prepareAgentSchema.parse(Object.fromEntries(formData.entries()));
    const creatorWallet = getAddress(fields.creatorWallet);
    if (session.wallet !== creatorWallet) return jsonError("Wallet session mismatch", 403);

    const file = formData.get("dataset");
    if (!(file instanceof File)) return jsonError("Dataset file is required", 400);

    let inputSchema: unknown;
    try {
      inputSchema = JSON.parse(fields.inputSchema);
    } catch {
      return jsonError("Input schema must be valid JSON", 400);
    }

    await ensureProfile(creatorWallet, "CREATOR");

    const encryptedDataset = encryptBuffer(Buffer.from(await file.arrayBuffer()));
    const datasetUpload = await uploadBytesToZeroG(encryptedDataset.bytes);
    const metadataUpload = await uploadJsonToZeroG({
      name: fields.name,
      tagline: fields.tagline,
      category: fields.category,
      inputSchema,
      outputFormat: fields.outputFormat,
      datasetRoot: datasetUpload.rootHash,
      creatorWallet,
      createdAt: new Date().toISOString(),
    });

    if (!isHex(metadataUpload.rootHash, { strict: true })) {
      throw new Error("0G metadata root is not bytes32-compatible");
    }

    const { data: agent, error } = await supabaseAdmin()
      .from("agents")
      .insert({
        creator_wallet: creatorWallet,
        name: fields.name,
        tagline: fields.tagline,
        category: fields.category,
        input_schema: inputSchema,
        output_format: fields.outputFormat,
        price_wei: parseOgToWei(fields.priceOg),
        dataset_root: datasetUpload.rootHash,
        dataset_tx_hash: datasetUpload.txHash ?? null,
        dataset_key: encryptedDataset.key,
        metadata_root: metadataUpload.rootHash,
        metadata_tx_hash: metadataUpload.txHash ?? null,
      })
      .select("*")
      .single();
    assertSupabase(agent, error);

    const txRows: Array<Record<string, unknown>> = [];
    if (datasetUpload.txHash) {
      txRows.push({
        hash: datasetUpload.txHash,
        type: "DATASET_UPLOAD" as const,
        wallet: creatorWallet,
        chain_id: zeroGConfig.chainId,
        explorer_url: explorerTxUrl(datasetUpload.txHash),
        agent_id: agent.id,
      });
    }
    if (metadataUpload.txHash) {
      txRows.push({
        hash: metadataUpload.txHash,
        type: "METADATA_UPLOAD" as const,
        wallet: creatorWallet,
        chain_id: zeroGConfig.chainId,
        explorer_url: explorerTxUrl(metadataUpload.txHash),
        agent_id: agent.id,
      });
    }

    if (txRows.length) await supabaseAdmin().from("transactions").upsert(txRows, { onConflict: "hash" });

    return jsonOk({
      agent,
      contractArgs: {
        contractAddress: contractAddress(),
        metadataRoot: metadataUpload.rootHash,
        priceWei: agent.price_wei,
        category: agent.category,
      },
      storage: {
        datasetRoot: datasetUpload.rootHash,
        metadataRoot: metadataUpload.rootHash,
      },
    });
  });
}
