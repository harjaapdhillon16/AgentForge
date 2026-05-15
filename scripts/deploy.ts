import { network } from "hardhat";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const { ethers } = await network.create();

function writeContractAddress(address: string) {
  const envPath = ".env";
  const line = `AGENTFORGE_CONTRACT_ADDRESS="${address}"`;
  let env = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  if (/^AGENTFORGE_CONTRACT_ADDRESS=.*$/m.test(env)) {
    env = env.replace(/^AGENTFORGE_CONTRACT_ADDRESS=.*$/m, line);
  } else {
    env += `${env.endsWith("\n") || env.length === 0 ? "" : "\n"}${line}\n`;
  }
  writeFileSync(envPath, env);
}

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying AgentForgeMarketplace with", deployer.address);

  const contract = await ethers.deployContract("AgentForgeMarketplace");
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  writeContractAddress(address);
  console.log("AgentForgeMarketplace deployed to:", address);
  console.log("Updated AGENTFORGE_CONTRACT_ADDRESS in .env");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
