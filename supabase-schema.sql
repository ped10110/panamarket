-- Drop existing tables if they exist (clean slate)
drop table if exists public.proposals cascade;
drop table if exists public.kyc_submissions cascade;
drop table if exists public.trades cascade;
drop table if exists public.transactions cascade;
drop table if exists public.wallets cascade;
drop table if exists public.profiles cascade;

-- ─── PROFILES ────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  phone text,
  country text not null default 'Nigeria',
  country_flag text not null default '🇳🇬',
  kyc_tier integer not null default 0,
  kyc_status text not null default 'unverified',
  role text not null default 'user',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Allow admin/service role to read all profiles (for KYC review panel)
create policy "Service role full access profiles"
  on public.profiles for all using (true);

-- ─── WALLETS ─────────────────────────────────────────────────────────────────
create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade unique not null,
  balance numeric not null default 0,
  currency text not null default 'USDC',
  updated_at timestamptz default now()
);

alter table public.wallets enable row level security;

create policy "Users can read own wallet"
  on public.wallets for select using (auth.uid() = user_id);

create policy "Users can update own wallet"
  on public.wallets for update using (auth.uid() = user_id);

create policy "Users can insert own wallet"
  on public.wallets for insert with check (auth.uid() = user_id);

-- ─── TRANSACTIONS ─────────────────────────────────────────────────────────────
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null,
  amount numeric not null,
  description text,
  provider text,
  status text not null default 'pending',
  reference text,
  created_at timestamptz default now()
);

alter table public.transactions enable row level security;

create policy "Users can read own transactions"
  on public.transactions for select using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert with check (auth.uid() = user_id);

-- ─── TRADES ──────────────────────────────────────────────────────────────────
create table public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  market_id text not null,
  outcome text not null,
  amount numeric not null,
  shares numeric not null,
  price numeric not null,
  status text not null default 'open',
  payout numeric,
  created_at timestamptz default now()
);

alter table public.trades enable row level security;

create policy "Users can read own trades"
  on public.trades for select using (auth.uid() = user_id);

create policy "Users can insert own trades"
  on public.trades for insert with check (auth.uid() = user_id);

-- ─── KYC SUBMISSIONS ─────────────────────────────────────────────────────────
create table public.kyc_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  tier_requested integer not null,
  full_name text not null,
  id_type text not null,
  id_number text not null,
  phone text not null,
  country text not null,
  selfie_url text,
  id_doc_url text,
  status text not null default 'pending',
  reviewer_id uuid,
  reviewer_note text,
  submitted_at timestamptz default now(),
  reviewed_at timestamptz
);

alter table public.kyc_submissions enable row level security;

create policy "Users can read own kyc"
  on public.kyc_submissions for select using (auth.uid() = user_id);

create policy "Users can insert own kyc"
  on public.kyc_submissions for insert with check (auth.uid() = user_id);

create policy "Service role can manage all kyc"
  on public.kyc_submissions for all using (true);

-- ─── PROPOSALS ───────────────────────────────────────────────────────────────
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references public.profiles(id) on delete cascade not null,
  creator_name text not null,
  creator_role text not null,
  title text not null,
  description text,
  category text not null,
  scope text not null default 'local',
  country text not null,
  country_flag text not null,
  end_date date not null,
  resolution_source text not null,
  resolution_details text,
  initial_liquidity numeric not null default 50,
  creator_fee numeric not null default 1,
  tags text[] default '{}',
  status text not null default 'pending',
  reviewer_note text,
  submitted_at timestamptz default now(),
  reviewed_at timestamptz
);

alter table public.proposals enable row level security;

create policy "Anyone can read proposals"
  on public.proposals for select using (true);

create policy "Users can insert proposals"
  on public.proposals for insert with check (auth.uid() = creator_id);

create policy "Users can update own proposals"
  on public.proposals for update using (auth.uid() = creator_id);
