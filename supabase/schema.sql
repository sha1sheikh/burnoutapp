-- Thabaat — Burnout Forecaster
-- Run this entire file in the Supabase SQL editor (Project → SQL Editor → New query)
-- Re-running is safe: all statements use IF NOT EXISTS / OR REPLACE.

-- ──────────────────────────────────────────────────────────────────────────────
-- ENUMS
-- ──────────────────────────────────────────────────────────────────────────────

do $$ begin
  create type public.tier_level as enum ('light', 'moderate', 'heavy');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.challenge_status as enum ('active', 'completed', 'abandoned');
exception when duplicate_object then null;
end $$;

-- ──────────────────────────────────────────────────────────────────────────────
-- PROFILES
-- One row per user; created automatically by trigger on auth.users insert.
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id           uuid references auth.users on delete cascade primary key,
  display_name text,
  values_mode  boolean not null default true,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy if not exists "profiles_select_own"
  on public.profiles for select using (auth.uid() = id);

create policy if not exists "profiles_insert_own"
  on public.profiles for insert with check (auth.uid() = id);

create policy if not exists "profiles_update_own"
  on public.profiles for update using (auth.uid() = id);

-- ──────────────────────────────────────────────────────────────────────────────
-- TRAP SCORES
-- One row per diagnostic session; re-takeable weekly.
-- Columns map 1-to-1 to the 7 traps; each scored 0–5.
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.trap_scores (
  id               uuid default gen_random_uuid() primary key,
  user_id          uuid references auth.users on delete cascade not null,
  taken_at         timestamptz not null default now(),
  constant_hustle  smallint not null default 0 check (constant_hustle  between 0 and 5),
  martyr_complex   smallint not null default 0 check (martyr_complex   between 0 and 5),
  digital_overload smallint not null default 0 check (digital_overload between 0 and 5),
  comparison_trap  smallint not null default 0 check (comparison_trap  between 0 and 5),
  identity_trap    smallint not null default 0 check (identity_trap    between 0 and 5),
  always_on        smallint not null default 0 check (always_on        between 0 and 5),
  spiritual_drift  smallint not null default 0 check (spiritual_drift  between 0 and 5)
);

alter table public.trap_scores enable row level security;

create policy if not exists "trap_scores_select_own"
  on public.trap_scores for select using (auth.uid() = user_id);

create policy if not exists "trap_scores_insert_own"
  on public.trap_scores for insert with check (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- CHECKINS
-- One row per user per day (enforced by unique constraint).
-- energy 1–5; challenge_completed drives streak and forecast adherence modifier.
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.checkins (
  id                   uuid default gen_random_uuid() primary key,
  user_id              uuid references auth.users on delete cascade not null,
  date                 date not null default current_date,
  energy               smallint not null check (energy between 1 and 5),
  challenge_completed  boolean not null default false,
  created_at           timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.checkins enable row level security;

create policy if not exists "checkins_select_own"
  on public.checkins for select using (auth.uid() = user_id);

create policy if not exists "checkins_insert_own"
  on public.checkins for insert with check (auth.uid() = user_id);

create policy if not exists "checkins_update_own"
  on public.checkins for update using (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- WEEKLY PROXIES
-- Low-fidelity weekly self-report: sleep and screen tiers only (never daily).
-- week_start is always the Monday of the relevant week.
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.weekly_proxies (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users on delete cascade not null,
  week_start  date not null,
  sleep_tier  public.tier_level,
  screen_tier public.tier_level,
  created_at  timestamptz not null default now(),
  unique (user_id, week_start)
);

alter table public.weekly_proxies enable row level security;

create policy if not exists "weekly_proxies_select_own"
  on public.weekly_proxies for select using (auth.uid() = user_id);

create policy if not exists "weekly_proxies_insert_own"
  on public.weekly_proxies for insert with check (auth.uid() = user_id);

create policy if not exists "weekly_proxies_update_own"
  on public.weekly_proxies for update using (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- ACTIVE CHALLENGE
-- Hard rule: one active challenge per user at a time (unique on user_id).
-- challenge_id references the challenge bank in lib/challenges.ts (client-side).
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.active_challenge (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users on delete cascade not null unique,
  challenge_id text not null,
  dimension   text not null check (dimension in ('physical', 'emotional', 'spiritual', 'team')),
  started_at  timestamptz not null default now(),
  streak_count smallint not null default 0,
  status      public.challenge_status not null default 'active'
);

alter table public.active_challenge enable row level security;

create policy if not exists "active_challenge_select_own"
  on public.active_challenge for select using (auth.uid() = user_id);

create policy if not exists "active_challenge_insert_own"
  on public.active_challenge for insert with check (auth.uid() = user_id);

create policy if not exists "active_challenge_update_own"
  on public.active_challenge for update using (auth.uid() = user_id);

create policy if not exists "active_challenge_delete_own"
  on public.active_challenge for delete using (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- TECH RESET
-- One-time setup checklist; item_key matches keys in lib/techReset.ts.
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.tech_reset (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users on delete cascade not null,
  item_key   text not null,
  completed  boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, item_key)
);

alter table public.tech_reset enable row level security;

create policy if not exists "tech_reset_select_own"
  on public.tech_reset for select using (auth.uid() = user_id);

create policy if not exists "tech_reset_insert_own"
  on public.tech_reset for insert with check (auth.uid() = user_id);

create policy if not exists "tech_reset_update_own"
  on public.tech_reset for update using (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- TECH-FREE ZONES
-- Recurring scheduled zones; will trigger local push notifications.
-- time_window is a freeform string, e.g. "7:00pm–9:00pm".
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.tech_free_zones (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users on delete cascade not null,
  label       text not null,
  recurrence  text not null,
  time_window text not null,
  created_at  timestamptz not null default now()
);

alter table public.tech_free_zones enable row level security;

create policy if not exists "tech_free_zones_select_own"
  on public.tech_free_zones for select using (auth.uid() = user_id);

create policy if not exists "tech_free_zones_insert_own"
  on public.tech_free_zones for insert with check (auth.uid() = user_id);

create policy if not exists "tech_free_zones_update_own"
  on public.tech_free_zones for update using (auth.uid() = user_id);

create policy if not exists "tech_free_zones_delete_own"
  on public.tech_free_zones for delete using (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- COMMITMENTS
-- Logged when the user adds a new responsibility; triggers reflection prompt.
-- ──────────────────────────────────────────────────────────────────────────────

create table if not exists public.commitments (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users on delete cascade not null,
  label      text not null,
  created_at timestamptz not null default now()
);

alter table public.commitments enable row level security;

create policy if not exists "commitments_select_own"
  on public.commitments for select using (auth.uid() = user_id);

create policy if not exists "commitments_insert_own"
  on public.commitments for insert with check (auth.uid() = user_id);

create policy if not exists "commitments_delete_own"
  on public.commitments for delete using (auth.uid() = user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- TRIGGER: auto-create profile row when a new user signs up
-- ──────────────────────────────────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, values_mode)
  values (
    new.id,
    new.raw_user_meta_data ->> 'display_name',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
