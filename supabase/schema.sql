-- Run this once in Supabase > SQL Editor on a NEW project.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text,
  points int default 0,
  created_at timestamptz default now()
);

create table if not exists public.questions (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  subject text not null,
  title text not null,
  body text,
  created_at timestamptz default now()
);

create table if not exists public.answers (
  id bigint generated always as identity primary key,
  question_id bigint references public.questions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  body text not null,
  is_best boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.votes (
  user_id uuid references auth.users(id) on delete cascade,
  answer_id bigint references public.answers(id) on delete cascade,
  value smallint check (value in (-1, 1)),
  primary key (user_id, answer_id)
);

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, full_name)
  values (new.id, new.raw_user_meta_data->>'username', new.raw_user_meta_data->>'full_name');
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.votes enable row level security;

drop policy if exists "public read profiles" on public.profiles;
drop policy if exists "own profile" on public.profiles;
create policy "public read profiles" on public.profiles for select using (true);
create policy "own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "public read questions" on public.questions;
drop policy if exists "own questions" on public.questions;
create policy "public read questions" on public.questions for select using (true);
create policy "own questions" on public.questions for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "public read answers" on public.answers;
drop policy if exists "own answers" on public.answers;
create policy "public read answers" on public.answers for select using (true);
create policy "own answers" on public.answers for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own votes" on public.votes;
create policy "own votes" on public.votes for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
