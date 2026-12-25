-- ============================================================================
-- Study Tracker Schema (Daily Logs + ProgrammerCarl & Java Bagu Progress)
-- Safe to run multiple times (idempotent) in Supabase SQL Editor
-- ============================================================================

-- 1. Daily study and problem-solving log table
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  log_date date not null,
  study_content text not null default '',
  problems_solved integer not null default 0 check (problems_solved >= 0),
  solved_problem_ids text[] not null default '{}',
  studied_topic_ids text[] not null default '{}',
  summary text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_logs_user_date_unique unique (user_id, log_date)
);

-- Ensure columns exist even if an earlier version of daily_logs was created
alter table public.daily_logs
  add column if not exists solved_problem_ids text[] not null default '{}',
  add column if not exists studied_topic_ids text[] not null default '{}';

-- 2. Cloud-synced per-item progress (ProgrammerCarl problems & Java Bagu topics)
create table if not exists public.item_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item_key text not null,
  category text not null check (category in ('carl', 'bagu')),
  status text not null check (status in ('done', 'review')),
  note text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, item_key)
);

alter table public.item_progress
  add column if not exists note text not null default '';

-- 3. Internship projects & interview defense tracking table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  tech_stack text not null default '',
  stage text not null default 'building' check (stage in ('planning', 'building', 'polishing', 'ready')),
  repo_url text not null default '',
  pitch text not null default '',
  architecture_notes text not null default '',
  highlights text not null default '',
  interview_qa text not null default '',
  milestones jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Automatically refresh updated_at on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists trg_daily_logs_updated_at on public.daily_logs;
create trigger trg_daily_logs_updated_at
before update on public.daily_logs
for each row
execute function public.set_updated_at();

drop trigger if exists trg_item_progress_updated_at on public.item_progress;
create trigger trg_item_progress_updated_at
before update on public.item_progress
for each row
execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

-- 5. Row-Level Security (RLS) for daily_logs
alter table public.daily_logs enable row level security;

drop policy if exists "Users can view own daily_logs" on public.daily_logs;
create policy "Users can view own daily_logs"
on public.daily_logs
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own daily_logs" on public.daily_logs;
create policy "Users can insert own daily_logs"
on public.daily_logs
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own daily_logs" on public.daily_logs;
create policy "Users can update own daily_logs"
on public.daily_logs
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own daily_logs" on public.daily_logs;
create policy "Users can delete own daily_logs"
on public.daily_logs
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- 6. Row-Level Security (RLS) for item_progress
alter table public.item_progress enable row level security;

drop policy if exists "Users can view own item_progress" on public.item_progress;
create policy "Users can view own item_progress"
on public.item_progress
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own item_progress" on public.item_progress;
create policy "Users can insert own item_progress"
on public.item_progress
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own item_progress" on public.item_progress;
create policy "Users can update own item_progress"
on public.item_progress
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own item_progress" on public.item_progress;
create policy "Users can delete own item_progress"
on public.item_progress
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- 7. Row-Level Security (RLS) for projects
alter table public.projects enable row level security;

drop policy if exists "Users can view own projects" on public.projects;
create policy "Users can view own projects"
on public.projects
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own projects" on public.projects;
create policy "Users can insert own projects"
on public.projects
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own projects" on public.projects;
create policy "Users can update own projects"
on public.projects
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own projects" on public.projects;
create policy "Users can delete own projects"
on public.projects
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- 8. Explicit schema & table-level privileges (least privilege: authenticated only)
grant usage on schema public to authenticated;
revoke all on table public.daily_logs from anon;
revoke all on table public.item_progress from anon;
revoke all on table public.projects from anon;

grant select, insert, update, delete on table public.daily_logs to authenticated;
grant select, insert, update, delete on table public.item_progress to authenticated;
grant select, insert, update, delete on table public.projects to authenticated;
grant execute on function public.set_updated_at() to authenticated;

-- 9. Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
