create extension if not exists pgcrypto;

do $$ begin
  create type user_role as enum ('BUYER', 'CREATOR');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type agent_category as enum ('FINANCE', 'LEGAL', 'MEDICAL', 'RESEARCH', 'CUSTOM');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type task_status as enum ('PENDING', 'RUNNING', 'COMPLETE', 'FAILED', 'REFUNDED');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type tx_type as enum (
    'DATASET_UPLOAD',
    'METADATA_UPLOAD',
    'AGENT_REGISTERED',
    'PAYMENT_DEPOSIT',
    'TASK_SETTLE',
    'RATING',
    'WITHDRAW',
    'REFUND'
  );
exception when duplicate_object then null;
end $$;

create table if not exists app_profiles (
  wallet text primary key,
  role user_role not null,
  display_name text not null,
  bio text not null default '',
  verified boolean not null default false,
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists auth_nonces (
  wallet text primary key,
  nonce text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists agents (
  id uuid primary key default gen_random_uuid(),
  on_chain_agent_id text unique,
  creator_wallet text not null references app_profiles(wallet) on delete cascade,
  name text not null,
  tagline text not null,
  category agent_category not null,
  input_schema jsonb not null,
  output_format text not null,
  price_wei text not null,
  dataset_root text not null,
  dataset_tx_hash text,
  dataset_key text,
  metadata_root text not null,
  metadata_tx_hash text,
  model_version text not null default '0G Router',
  is_live boolean not null default false,
  register_tx_hash text,
  tasks_completed integer not null default 0,
  avg_rating double precision not null default 0,
  accuracy_score double precision not null default 0,
  avg_response_ms integer not null default 0,
  total_earnings_wei text not null default '0',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  chain_task_id text not null unique,
  agent_id uuid not null references agents(id) on delete cascade,
  on_chain_agent_id text not null,
  buyer_wallet text not null references app_profiles(wallet) on delete cascade,
  input jsonb not null,
  output jsonb,
  status task_status not null default 'PENDING',
  price_wei text not null,
  payment_tx_hash text,
  settle_tx_hash text,
  rating_tx_hash text,
  refund_tx_hash text,
  log_root text,
  log_tx_hash text,
  log_key text,
  rating integer check (rating is null or rating between 1 and 5),
  accuracy_bps integer,
  response_ms integer,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  hash text not null unique,
  type tx_type not null,
  wallet text,
  chain_id integer not null,
  explorer_url text not null,
  agent_id uuid references agents(id) on delete set null,
  task_id uuid references tasks(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists agents_category_live_idx on agents(category, is_live);
create index if not exists agents_creator_wallet_idx on agents(creator_wallet);
create index if not exists tasks_buyer_wallet_idx on tasks(buyer_wallet);
create index if not exists tasks_agent_id_idx on tasks(agent_id);
create index if not exists tasks_status_idx on tasks(status);
create index if not exists transactions_wallet_idx on transactions(wallet);
create index if not exists transactions_type_idx on transactions(type);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists app_profiles_set_updated_at on app_profiles;
create trigger app_profiles_set_updated_at
before update on app_profiles
for each row execute function set_updated_at();

drop trigger if exists agents_set_updated_at on agents;
create trigger agents_set_updated_at
before update on agents
for each row execute function set_updated_at();

drop trigger if exists tasks_set_updated_at on tasks;
create trigger tasks_set_updated_at
before update on tasks
for each row execute function set_updated_at();

alter table app_profiles enable row level security;
alter table auth_nonces enable row level security;
alter table agents enable row level security;
alter table tasks enable row level security;
alter table transactions enable row level security;
