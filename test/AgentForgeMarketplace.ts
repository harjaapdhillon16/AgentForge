import { expect } from "chai";
import type { BaseContract, ContractTransactionResponse, Signer } from "ethers";
import { network } from "hardhat";

const { ethers } = await network.create();

type AgentStats = [bigint, bigint, bigint, bigint, boolean] & {
  taskCount: bigint;
  avgRatingBps: bigint;
  avgAccuracyBps: bigint;
  earningsWei: bigint;
  isLive: boolean;
};

type AgentForgeContract = BaseContract & {
  registerAgent(metadataRoot: string, priceWei: bigint, category: string): Promise<ContractTransactionResponse>;
  depositFunds(taskId: string, agentId: number, overrides?: { value: bigint }): Promise<ContractTransactionResponse>;
  executePayment(taskId: string, logRoot: string, accuracyBps: number): Promise<ContractTransactionResponse>;
  logTaskOutcome(taskId: string, rating: number): Promise<ContractTransactionResponse>;
  refundTask(taskId: string): Promise<ContractTransactionResponse>;
  withdrawEarnings(): Promise<ContractTransactionResponse>;
  creatorBalances(address: string): Promise<bigint>;
  getAgentStats(agentId: number): Promise<AgentStats>;
  connect(signer: Signer): AgentForgeContract;
};

describe("AgentForgeMarketplace", function () {
  async function deployFixture() {
    const [operator, creator, buyer, other] = await ethers.getSigners();
    void operator;
    const contract = (await ethers.deployContract("AgentForgeMarketplace")) as unknown as AgentForgeContract;
    const price = ethers.parseEther("0.02");
    const metadataRoot = ethers.keccak256(ethers.toUtf8Bytes("metadata"));
    const logRoot = ethers.keccak256(ethers.toUtf8Bytes("task-log"));
    const taskId = ethers.keccak256(ethers.toUtf8Bytes("task-1"));

    return { contract, operator, creator, buyer, other, price, metadataRoot, logRoot, taskId };
  }

  it("registers an agent and exposes initial stats", async function () {
    const { contract, creator, price, metadataRoot } = await deployFixture();

    await expect(contract.connect(creator).registerAgent(metadataRoot, price, "FINANCE"))
      .to.emit(contract, "AgentRegistered")
      .withArgs(1n, creator.address, metadataRoot, price, "FINANCE");

    const stats = await contract.getAgentStats(1);
    expect(stats.taskCount).to.equal(0n);
    expect(stats.avgRatingBps).to.equal(0n);
    expect(stats.isLive).to.equal(true);
  });

  it("escrows the exact native 0G payment and settles creator earnings", async function () {
    const { contract, creator, buyer, price, metadataRoot, taskId, logRoot } = await deployFixture();
    await contract.connect(creator).registerAgent(metadataRoot, price, "LEGAL");

    await expect(contract.connect(buyer).depositFunds(taskId, 1, { value: price }))
      .to.emit(contract, "FundsDeposited")
      .withArgs(taskId, 1n, buyer.address, price);

    await expect(contract.executePayment(taskId, logRoot, 9200))
      .to.emit(contract, "TaskSettled")
      .withArgs(taskId, 1n, creator.address, price, logRoot, 9200n);

    expect(await contract.creatorBalances(creator.address)).to.equal(price);
    const stats = await contract.getAgentStats(1);
    expect(stats.taskCount).to.equal(1n);
    expect(stats.avgAccuracyBps).to.equal(9200n);
  });

  it("rejects incorrect payments and duplicate task IDs", async function () {
    const { contract, creator, buyer, price, metadataRoot, taskId } = await deployFixture();
    await contract.connect(creator).registerAgent(metadataRoot, price, "RESEARCH");

    await expect(contract.connect(buyer).depositFunds(taskId, 1, { value: 1n })).to.be.revertedWith(
      "Incorrect payment",
    );
    await contract.connect(buyer).depositFunds(taskId, 1, { value: price });
    await expect(contract.connect(buyer).depositFunds(taskId, 1, { value: price })).to.be.revertedWith(
      "Task exists",
    );
  });

  it("allows only the operator to settle or refund", async function () {
    const { contract, creator, buyer, other, price, metadataRoot, taskId, logRoot } = await deployFixture();
    await contract.connect(creator).registerAgent(metadataRoot, price, "CUSTOM");
    await contract.connect(buyer).depositFunds(taskId, 1, { value: price });

    await expect(contract.connect(other).executePayment(taskId, logRoot, 9000)).to.be.revertedWith("Only owner");
    await expect(contract.connect(other).refundTask(taskId)).to.be.revertedWith("Only owner");
  });

  it("lets the buyer rate exactly once after completion", async function () {
    const { contract, creator, buyer, other, price, metadataRoot, taskId, logRoot } = await deployFixture();
    await contract.connect(creator).registerAgent(metadataRoot, price, "MEDICAL");
    await contract.connect(buyer).depositFunds(taskId, 1, { value: price });
    await contract.executePayment(taskId, logRoot, 8800);

    await expect(contract.connect(other).logTaskOutcome(taskId, 5)).to.be.revertedWith("Only buyer");
    await expect(contract.connect(buyer).logTaskOutcome(taskId, 5))
      .to.emit(contract, "TaskRated")
      .withArgs(taskId, 1n, buyer.address, 5);
    await expect(contract.connect(buyer).logTaskOutcome(taskId, 4)).to.be.revertedWith("Already rated");

    const stats = await contract.getAgentStats(1);
    expect(stats.avgRatingBps).to.equal(10000n);
  });

  it("refunds failed tasks and lets creators withdraw settled earnings", async function () {
    const { contract, creator, buyer, price, metadataRoot, taskId, logRoot } = await deployFixture();
    await contract.connect(creator).registerAgent(metadataRoot, price, "FINANCE");
    await contract.connect(buyer).depositFunds(taskId, 1, { value: price });
    await expect(contract.refundTask(taskId)).to.emit(contract, "TaskRefunded");

    const secondTaskId = ethers.keccak256(ethers.toUtf8Bytes("task-2"));
    await contract.connect(buyer).depositFunds(secondTaskId, 1, { value: price });
    await contract.executePayment(secondTaskId, logRoot, 9100);

    await expect(contract.connect(creator).withdrawEarnings()).to.changeEtherBalance(ethers, creator, price);
    expect(await contract.creatorBalances(creator.address)).to.equal(0n);
  });
});
