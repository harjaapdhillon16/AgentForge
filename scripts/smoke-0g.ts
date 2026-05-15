import { config } from "dotenv";
import { uploadJsonToZeroG } from "../src/lib/adapters/storage";
import { classifyTask } from "../src/lib/adapters/router";

config();

async function main() {
  const upload = await uploadJsonToZeroG({
    app: "AgentForge",
    type: "smoke-test",
    timestamp: new Date().toISOString(),
  });
  console.log("0G Storage root:", upload.rootHash);
  console.log("0G Storage tx:", upload.txHash);

  const classification = await classifyTask("Review this vendor contract for renewal and liability risks.");
  console.log("0G Router classification:", classification);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
