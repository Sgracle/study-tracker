export type PkRankMode = 'today' | 'week' | 'total'

export interface PkLeaderboardEntry {
  user_id: string
  nickname: string
  target_role: string
  codetop_done: number
  bagu_done: number
  today_algo: number
  today_bagu: number
  week_problems: number
  total_days: number
  streak_days: number
  last_active_at: string | null
}

export function computeEntryScore(
  entry: PkLeaderboardEntry,
  mode: PkRankMode,
): number {
  if (mode === 'today') return entry.today_algo * 2 + entry.today_bagu
  if (mode === 'week') return entry.week_problems
  return entry.codetop_done + entry.bagu_done
}

export function sortPkEntries(
  entries: PkLeaderboardEntry[],
  mode: PkRankMode,
): PkLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    const scoreDiff = computeEntryScore(b, mode) - computeEntryScore(a, mode)
    if (scoreDiff !== 0) return scoreDiff
    if (mode === 'today') {
      if (b.today_algo !== a.today_algo) return b.today_algo - a.today_algo
      if (b.today_bagu !== a.today_bagu) return b.today_bagu - a.today_bagu
    }
    const totalDiff =
      b.codetop_done + b.bagu_done - (a.codetop_done + a.bagu_done)
    if (totalDiff !== 0) return totalDiff
    return b.streak_days - a.streak_days
  })
}

export const PK_SETUP_SQL = `-- PK 进度榜：用户昵称表 + 仅数值聚合 RPC（不暴露项目与个人笔记）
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
on public.profiles for select to authenticated using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
on public.profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on table public.profiles from anon;
grant select, insert, update on table public.profiles to authenticated;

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
    select ad.user_id, max(ad.log_date) as anchor_date
    from active_dates ad
    group by ad.user_id
  ),
  streak_calc as (
    select numbered.user_id, count(*)::integer as streak_days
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

notify pgrst, 'reload schema';`
