export type ProjectStage = 'planning' | 'building' | 'polishing' | 'ready'

export interface ProjectMilestone {
  id: string
  text: string
  done: boolean
}

export interface StudyProject {
  id: string
  user_id: string
  name: string
  tech_stack: string
  stage: ProjectStage
  repo_url: string
  pitch: string
  architecture_notes: string
  highlights: string
  interview_qa: string
  milestones: ProjectMilestone[]
  created_at: string
  updated_at: string
}

export type StudyProjectDraft = Omit<
  StudyProject,
  'id' | 'user_id' | 'created_at' | 'updated_at'
>

export const PROJECT_STAGE_LABELS: Record<ProjectStage, string> = {
  planning: '规划选型',
  building: '功能开发中',
  polishing: '压测与简历打磨',
  ready: '可脱稿面试',
}

export const PROJECTS_TABLE_SQL = `create table if not exists public.projects (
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

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Users can view own projects" on public.projects;
create policy "Users can view own projects" on public.projects
for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own projects" on public.projects;
create policy "Users can insert own projects" on public.projects
for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own projects" on public.projects;
create policy "Users can update own projects" on public.projects
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own projects" on public.projects;
create policy "Users can delete own projects" on public.projects
for delete to authenticated using ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
revoke all on table public.projects from anon;
grant select, insert, update, delete on table public.projects to authenticated;
notify pgrst, 'reload schema';`
