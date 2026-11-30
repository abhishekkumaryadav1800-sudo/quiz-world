-- QUIZ WORLD Phase 5 starter schema (Supabase/Postgres)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  xp bigint not null default 0 check (xp >= 0),
  games_played integer not null default 0 check (games_played >= 0),
  best_percent integer not null default 0 check (best_percent between 0 and 100),
  updated_at timestamptz not null default now()
);
create table if not exists public.quiz_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text unique not null,
  host_id uuid references auth.users(id) on delete set null,
  topic text not null,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  created_at timestamptz not null default now()
);
create table if not exists public.room_players (
  room_id uuid references public.quiz_rooms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  score integer not null default 0,
  joined_at timestamptz not null default now(),
  primary key(room_id,user_id)
);
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  topic text not null,
  score integer not null,
  total integer not null,
  percent integer not null check (percent between 0 and 100),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.quiz_rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.quiz_results enable row level security;
create policy "profiles readable" on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update using (auth.uid()=id);
create policy "users insert own profile" on public.profiles for insert with check (auth.uid()=id);
create policy "rooms readable" on public.quiz_rooms for select using (true);
create policy "authenticated create rooms" on public.quiz_rooms for insert with check (auth.uid()=host_id);
create policy "host update rooms" on public.quiz_rooms for update using (auth.uid()=host_id);
create policy "room players readable" on public.room_players for select using (true);
create policy "players join as themselves" on public.room_players for insert with check (auth.uid()=user_id);
create policy "players update own score" on public.room_players for update using (auth.uid()=user_id);
create policy "results readable" on public.quiz_results for select using (true);
create policy "insert own results" on public.quiz_results for insert with check (auth.uid()=user_id);
