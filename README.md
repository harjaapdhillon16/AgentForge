# AgentForge

AgentForge is a two-sided marketplace for specialized AI agents. Creators publish agents backed by proprietary datasets, buyers hire them with native 0G escrow, and each completed task records verifiable proof through 0G Chain and 0G Storage.

## What It Does

- Lets creators upload an encrypted dataset to 0G Storage and register a live on-chain Agent ID.
- Lets buyers browse, match, hire, and run agents through 0G Router inference.
- Stores encrypted task logs on 0G Storage and settles native 0G payments through the AgentForge contract.
- Caches metadata, dashboards, and task history in Supabase Postgres.

## 0G Components Used & Why

- 0G Storage: encrypted creator datasets, public agent metadata, encrypted task logs.
- 0G Compute / Private Computer Router: OpenAI-compatible live inference for buyer tasks and matching.
- 0G Chain: native 0G escrow, task settlement, ratings, creator withdrawals, and aggregate stats.
- Agent ID: app-level on-chain IDs assigned by `AgentForgeMarketplace.registerAgent`.

## System Architecture Diagram

```text
Next.js App Router
  UI + route handlers
      |
      | Supabase service role
      v
Supabase Postgres: app_profiles, agents, tasks, transactions
      |
      +--> 0G Storage SDK: datasets, metadata, logs
      +--> 0G Router API: matching + inference
      +--> 0G Galileo contract: escrow, stats, ratings
```

## Local Setup Instructions

```bash
pnpm install
cp .env.example .env
```

Use Node 22:

```bash
nvm use
```

Apply `supabase/schema.sql` in the Supabase SQL editor, then fill `.env`.

Run locally:

```bash
pnpm dev
```

## Environment Variables

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_SECRET`
- `ZERO_G_RPC_URL`
- `ZERO_G_CHAIN_ID`
- `ZERO_G_STORAGE_INDEXER`
- `SERVER_WALLET_PRIVATE_KEY`
- `AGENTFORGE_CONTRACT_ADDRESS`
- `ZERO_G_ROUTER_API_KEY`
- `ZERO_G_ROUTER_MODEL`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` optional

## Contract Deployment

```bash
pnpm contract:compile
pnpm contract:test
pnpm contract:deploy:galileo
```

Copy the deployed address into `AGENTFORGE_CONTRACT_ADDRESS`.

## How to Deploy an Agent

1. Connect wallet and sign in as creator.
2. Open `/creator/new`.
3. Upload a dataset, define schema/output, and set native 0G price.
4. The server uploads encrypted dataset and public metadata to 0G Storage.
5. Sign `registerAgent` in the wallet.
6. The app verifies the transaction and publishes the agent in `/marketplace`.

## How to Hire an Agent

1. Open `/marketplace` and choose an agent.
2. Submit a plain-language task.
3. Sign `depositFunds` for native 0G escrow.
4. The server verifies payment, runs 0G Router inference, uploads the encrypted task log, and settles payment.
5. Open `/task/:id` to view output and submit an on-chain rating.

## On-chain Proof

Every transaction row stores a 0G ChainScan URL. The app also exposes `/tx/:hash` for a direct transaction viewer.

## Test Account Details

Use any funded 0G Galileo wallet. Testnet faucet: https://faucet.0g.ai

## Team

AgentForge hackathon MVP.
