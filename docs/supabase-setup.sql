-- Satyam's 2027 Life Planner — Supabase Free Tier Setup
-- Run this entire script inside Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security so ONLY you can read/write your own row
alter table public.user_state enable row level security;

drop policy if exists "Users can read own state" on public.user_state;
create policy "Users can read own state"
  on public.user_state
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own state" on public.user_state;
create policy "Users can insert own state"
  on public.user_state
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own state" on public.user_state;
create policy "Users can update own state"
  on public.user_state
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enable Realtime so phone <-> PC stay synced live when both are open
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'user_state'
  ) then
    alter publication supabase_realtime add table public.user_state;
  end if;
end $$;
