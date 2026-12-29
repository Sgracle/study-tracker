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

-- 9. Public teammate profiles (nickname & target role only; projects & notes remain strictly private)
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nickname text not null default '',
  target_role text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "Authenticated users can view profiles" on public.profiles;
create policy "Authenticated users can view profiles"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on table public.profiles from anon;
grant select, insert, update on table public.profiles to authenticated;

-- 10. Aggregated PK Leaderboard RPC (strictly numerical progress; zero leakage of projects/notes/full email)
create or replace function public.get_pk_leaderboard(p_today date default current_date)
returns table (
  user_id uuid,
  nickname text,
  target_role text,
  codetop_done integer,
  bagu_done integer,
  today_algo integer,
  today_bagu integer,
  week_problems integer,
  total_days integer,
  streak_days integer,
  last_active_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  v_today := greatest(current_date - 1, least(current_date + 1, coalesce(p_today, current_date)));

  return query
  with progress_agg as (
    select
      ip.user_id,
      count(*) filter (where ip.category = 'carl' and ip.status in ('done', 'review'))::integer as codetop_done,
      count(*) filter (where ip.category = 'bagu' and ip.status = 'done')::integer as bagu_done,
      count(*) filter (
        where ip.category = 'carl'
          and ip.status = 'done'
          and (ip.updated_at at time zone 'Asia/Shanghai')::date = v_today
      )::integer as today_algo_items,
      count(*) filter (
        where ip.category = 'bagu'
          and ip.status = 'done'
          and (ip.updated_at at time zone 'Asia/Shanghai')::date = v_today
      )::integer as today_bagu_items,
      max(ip.updated_at) as last_progress_at
    from public.item_progress ip
    group by ip.user_id
  ),
  log_agg as (
    select
      dl.user_id,
      count(*)::integer as total_days,
      coalesce(sum(dl.problems_solved) filter (where dl.log_date between v_today - 6 and v_today), 0)::integer as week_log_problems,
      coalesce(max(dl.problems_solved) filter (where dl.log_date = v_today), 0)::integer as today_log_problems,
      coalesce(max(coalesce(cardinality(dl.studied_topic_ids), 0)) filter (where dl.log_date = v_today), 0)::integer as today_log_bagu,
      max(dl.updated_at) as last_log_at
    from public.daily_logs dl
    group by dl.user_id
  ),
  active_dates as (
    select dl.user_id, dl.log_date
    from public.daily_logs dl
    where dl.log_date <= v_today
  ),
  latest_anchor as (
    select
      ad.user_id,
      max(ad.log_date) as anchor_date
    from active_dates ad
    group by ad.user_id
  ),
  streak_calc as (
    select
      numbered.user_id,
      count(*)::integer as streak_days
    from (
      select
        ad.user_id,
        ad.log_date,
        la.anchor_date,
        (la.anchor_date - ad.log_date) - (row_number() over (partition by ad.user_id order by ad.log_date desc) - 1) as gap
      from active_dates ad
      join latest_anchor la on la.user_id = ad.user_id
      where la.anchor_date >= v_today - 1
    ) numbered
    where numbered.gap = 0
    group by numbered.user_id
  )
  select
    u.id as user_id,
    coalesce(
      nullif(btrim(pr.nickname), ''),
      case
        when split_part(coalesce(u.email, ''), '@', 1) ~ '^[0-9]{6,}$' then
          left(split_part(u.email, '@', 1), 3) || '***' || right(split_part(u.email, '@', 1), 2)
        else
          coalesce(nullif(split_part(coalesce(u.email, ''), '@', 1), ''), '同学')
      end
    ) as nickname,
    coalesce(pr.target_role, '') as target_role,
    coalesce(pa.codetop_done, 0) as codetop_done,
    coalesce(pa.bagu_done, 0) as bagu_done,
    greatest(coalesce(la.today_log_problems, 0), coalesce(pa.today_algo_items, 0))::integer as today_algo,
    greatest(coalesce(la.today_log_bagu, 0), coalesce(pa.today_bagu_items, 0))::integer as today_bagu,
    (
      coalesce(la.week_log_problems, 0)
      + greatest(0, coalesce(pa.today_algo_items, 0) - coalesce(la.today_log_problems, 0))
    )::integer as week_problems,
    coalesce(la.total_days, 0) as total_days,
    coalesce(sc.streak_days, 0) as streak_days,
    greatest(pa.last_progress_at, la.last_log_at, u.last_sign_in_at) as last_active_at
  from auth.users u
  left join public.profiles pr on pr.user_id = u.id
  left join progress_agg pa on pa.user_id = u.id
  left join log_agg la on la.user_id = u.id
  left join streak_calc sc on sc.user_id = u.id
  where u.deleted_at is null;
end;
$$;

revoke all on function public.get_pk_leaderboard(date) from public, anon;
grant execute on function public.get_pk_leaderboard(date) to authenticated;

-- 11. Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
