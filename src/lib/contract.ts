export const agentForgeAbi = [
  {
    type: "function",
    name: "registerAgent",
    stateMutability: "nonpayable",
    inputs: [
      { name: "metadataRoot", type: "bytes32" },
      { name: "priceWei", type: "uint256" },
      { name: "category", type: "string" },
    ],
    outputs: [{ name: "agentId", type: "uint256" }],
  },
  {
    type: "function",
    name: "depositFunds",
    stateMutability: "payable",
    inputs: [
      { name: "taskId", type: "bytes32" },
      { name: "agentId", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "executePayment",
    stateMutability: "nonpayable",
    inputs: [
      { name: "taskId", type: "bytes32" },
      { name: "logRoot", type: "bytes32" },
      { name: "accuracyBps", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "logTaskOutcome",
    stateMutability: "nonpayable",
    inputs: [
      { name: "taskId", type: "bytes32" },
      { name: "rating", type: "uint8" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "withdrawEarnings",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "refundTask",
    stateMutability: "nonpayable",
    inputs: [{ name: "taskId", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    name: "getAgentStats",
    stateMutability: "view",
    inputs: [{ name: "agentId", type: "uint256" }],
    outputs: [
      { name: "taskCount", type: "uint256" },
      { name: "avgRatingBps", type: "uint256" },
      { name: "avgAccuracyBps", type: "uint256" },
      { name: "earningsWei", type: "uint256" },
      { name: "isLive", type: "bool" },
    ],
  },
  {
    type: "event",
    name: "AgentRegistered",
    inputs: [
      { name: "agentId", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "metadataRoot", type: "bytes32", indexed: false },
      { name: "priceWei", type: "uint256", indexed: false },
      { name: "category", type: "string", indexed: false },
    ],
  },
  {
    type: "event",
    name: "FundsDeposited",
    inputs: [
      { name: "taskId", type: "bytes32", indexed: true },
      { name: "agentId", type: "uint256", indexed: true },
      { name: "buyer", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "TaskSettled",
    inputs: [
      { name: "taskId", type: "bytes32", indexed: true },
      { name: "agentId", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "logRoot", type: "bytes32", indexed: false },
      { name: "accuracyBps", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "TaskRated",
    inputs: [
      { name: "taskId", type: "bytes32", indexed: true },
      { name: "agentId", type: "uint256", indexed: true },
      { name: "buyer", type: "address", indexed: true },
      { name: "rating", type: "uint8", indexed: false },
    ],
  },
  {
    type: "event",
    name: "TaskRefunded",
    inputs: [
      { name: "taskId", type: "bytes32", indexed: true },
      { name: "buyer", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "EarningsWithdrawn",
    inputs: [
      { name: "creator", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
] as const;
