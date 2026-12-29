export interface DailyLog {
  id: string
  user_id: string
  log_date: string
  study_content: string
  problems_solved: number
  solved_problem_ids: string[]
  studied_topic_ids: string[]
  summary: string
  created_at: string
  updated_at: string
}

export interface DailyLogDraft {
  log_date: string
  study_content: string
  problems_solved: number
  solved_problem_ids: string[]
  studied_topic_ids: string[]
  summary: string
}

export type ProgressStatus = 'done' | 'review'
export type ProgressCategory = 'carl' | 'bagu'

export interface ItemProgressRow {
  user_id: string
  item_key: string
  category: ProgressCategory
  status: ProgressStatus
  note?: string | null
  updated_at: string
}

export interface ProgressEntry {
  status: ProgressStatus
  updatedAt: string
  note?: string
}

export type ProgressMap = Record<string, ProgressEntry>

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function computeCurrentStreak(logs: DailyLog[]): number {
  if (logs.length === 0) return 0

  const dateSet = new Set(logs.map((item) => item.log_date))
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  if (!dateSet.has(getLocalDateString(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!dateSet.has(getLocalDateString(cursor))) {
      return 0
    }
  }

  let streak = 0
  while (dateSet.has(getLocalDateString(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function isTransientNetworkError(message: string): boolean {
  const lower = message.toLowerCase()
  return (
    lower.includes('load failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network connection was lost') ||
    lower.includes('fetch failed') ||
    lower.includes('err_network')
  )
}

export function formatSupabaseError(message: string): string {
  if (isTransientNetworkError(message)) {
    return '网络连接瞬时中断，请稍后重试（若刚从后台切回或网络切换，重按一次即可）。'
  }
  if (
    message.includes('daily_logs') &&
    (message.includes('schema cache') || message.includes('does not exist'))
  ) {
    return '云端数据库尚未创建 daily_logs 表（PGRST205）。请打开 Supabase SQL Editor 执行项目中的 supabase/schema.sql 脚本后再试。'
  }
  if (
    message.includes('item_progress') &&
    (message.includes('schema cache') || message.includes('does not exist'))
  ) {
    return '云端数据库尚未创建 item_progress 进度表。请在 Supabase SQL Editor 重新执行最新的 supabase/schema.sql 脚本。'
  }
  if (message.includes('permission denied for table')) {
    return `${message}（缺少 authenticated 角色的表级 GRANT 权限，请在 Supabase SQL Editor 执行补充授权 SQL）。`
  }
  return message
}
