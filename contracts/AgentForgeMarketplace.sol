// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract AgentForgeMarketplace {
    enum TaskStatus {
        None,
        Deposited,
        Complete,
        Refunded
    }

    struct Agent {
        address creator;
        bytes32 metadataRoot;
        uint256 priceWei;
        string category;
        bool isLive;
        uint256 taskCount;
        uint256 ratingSum;
        uint256 ratingCount;
        uint256 accuracySumBps;
        uint256 earningsWei;
    }

    struct TaskEscrow {
        uint256 agentId;
        address buyer;
        uint256 amount;
        TaskStatus status;
        bool rated;
        bytes32 logRoot;
        uint256 accuracyBps;
    }

    address public owner;
    uint256 public nextAgentId = 1;

    mapping(uint256 => Agent) public agents;
    mapping(bytes32 => TaskEscrow) public tasks;
    mapping(address => uint256) public creatorBalances;

    event AgentRegistered(
        uint256 indexed agentId,
        address indexed creator,
        bytes32 metadataRoot,
        uint256 priceWei,
        string category
    );
    event FundsDeposited(bytes32 indexed taskId, uint256 indexed agentId, address indexed buyer, uint256 amount);
    event TaskSettled(
        bytes32 indexed taskId,
        uint256 indexed agentId,
        address indexed creator,
        uint256 amount,
        bytes32 logRoot,
        uint256 accuracyBps
    );
    event TaskRated(bytes32 indexed taskId, uint256 indexed agentId, address indexed buyer, uint8 rating);
    event TaskRefunded(bytes32 indexed taskId, address indexed buyer, uint256 amount);
    event EarningsWithdrawn(address indexed creator, uint256 amount);
    event AgentLiveStatusChanged(uint256 indexed agentId, bool isLive);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier agentExists(uint256 agentId) {
        require(agents[agentId].creator != address(0), "Agent not found");
        _;
    }

    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Zero owner");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function registerAgent(bytes32 metadataRoot, uint256 priceWei, string calldata category) external returns (uint256) {
        require(metadataRoot != bytes32(0), "Metadata root required");
        require(priceWei > 0, "Price required");
        require(bytes(category).length > 0, "Category required");

        uint256 agentId = nextAgentId++;
        agents[agentId] = Agent({
            creator: msg.sender,
            metadataRoot: metadataRoot,
            priceWei: priceWei,
            category: category,
            isLive: true,
            taskCount: 0,
            ratingSum: 0,
            ratingCount: 0,
            accuracySumBps: 0,
            earningsWei: 0
        });

        emit AgentRegistered(agentId, msg.sender, metadataRoot, priceWei, category);
        return agentId;
    }

    function setAgentLive(uint256 agentId, bool isLive) external agentExists(agentId) {
        require(msg.sender == agents[agentId].creator || msg.sender == owner, "Not authorized");
        agents[agentId].isLive = isLive;
        emit AgentLiveStatusChanged(agentId, isLive);
    }

    function depositFunds(bytes32 taskId, uint256 agentId) external payable agentExists(agentId) {
        Agent storage agent = agents[agentId];
        require(agent.isLive, "Agent offline");
        require(taskId != bytes32(0), "Task ID required");
        require(tasks[taskId].status == TaskStatus.None, "Task exists");
        require(msg.value == agent.priceWei, "Incorrect payment");

        tasks[taskId] = TaskEscrow({
            agentId: agentId,
            buyer: msg.sender,
            amount: msg.value,
            status: TaskStatus.Deposited,
            rated: false,
            logRoot: bytes32(0),
            accuracyBps: 0
        });

        emit FundsDeposited(taskId, agentId, msg.sender, msg.value);
    }

    function executePayment(bytes32 taskId, bytes32 logRoot, uint256 accuracyBps) external onlyOwner {
        TaskEscrow storage task = tasks[taskId];
        require(task.status == TaskStatus.Deposited, "Task not payable");
        require(logRoot != bytes32(0), "Log root required");
        require(accuracyBps <= 10000, "Accuracy out of range");

        Agent storage agent = agents[task.agentId];
        task.status = TaskStatus.Complete;
        task.logRoot = logRoot;
        task.accuracyBps = accuracyBps;

        agent.taskCount += 1;
        agent.accuracySumBps += accuracyBps;
        agent.earningsWei += task.amount;
        creatorBalances[agent.creator] += task.amount;

        emit TaskSettled(taskId, task.agentId, agent.creator, task.amount, logRoot, accuracyBps);
    }

    function logTaskOutcome(bytes32 taskId, uint8 rating) external {
        TaskEscrow storage task = tasks[taskId];
        require(task.status == TaskStatus.Complete, "Task incomplete");
        require(msg.sender == task.buyer, "Only buyer");
        require(!task.rated, "Already rated");
        require(rating >= 1 && rating <= 5, "Invalid rating");

        Agent storage agent = agents[task.agentId];
        task.rated = true;
        agent.ratingSum += rating;
        agent.ratingCount += 1;

        emit TaskRated(taskId, task.agentId, msg.sender, rating);
    }

    function refundTask(bytes32 taskId) external onlyOwner {
        TaskEscrow storage task = tasks[taskId];
        require(task.status == TaskStatus.Deposited, "Task not refundable");

        task.status = TaskStatus.Refunded;
        uint256 amount = task.amount;
        task.amount = 0;

        (bool ok,) = payable(task.buyer).call{value: amount}("");
        require(ok, "Refund failed");

        emit TaskRefunded(taskId, task.buyer, amount);
    }

    function withdrawEarnings() external {
        uint256 amount = creatorBalances[msg.sender];
        require(amount > 0, "No earnings");
        creatorBalances[msg.sender] = 0;

        (bool ok,) = payable(msg.sender).call{value: amount}("");
        require(ok, "Withdraw failed");

        emit EarningsWithdrawn(msg.sender, amount);
    }

    function getAgentStats(uint256 agentId)
        external
        view
        agentExists(agentId)
        returns (uint256 taskCount, uint256 avgRatingBps, uint256 avgAccuracyBps, uint256 earningsWei, bool isLive)
    {
        Agent storage agent = agents[agentId];
        taskCount = agent.taskCount;
        avgRatingBps = agent.ratingCount == 0 ? 0 : (agent.ratingSum * 10000) / (agent.ratingCount * 5);
        avgAccuracyBps = agent.taskCount == 0 ? 0 : agent.accuracySumBps / agent.taskCount;
        earningsWei = agent.earningsWei;
        isLive = agent.isLive;
    }
}
