import type { ProgressCategory, ProgressEntry } from '../types/dailyLog'

export const REVIEW_INTERVAL_DAYS: Record<ProgressCategory, number> = {
  carl: 3,
  bagu: 5,
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function getDaysSince(iso: string, nowMs: number): number {
  const ts = Date.parse(iso)
  if (Number.isNaN(ts)) return 0
  return Math.max(0, (nowMs - ts) / MS_PER_DAY)
}

export function isExpiredDone(
  entry: ProgressEntry | undefined,
  category: ProgressCategory,
  nowMs: number,
): boolean {
  if (!entry || entry.status !== 'done') return false
  return getDaysSince(entry.updatedAt, nowMs) >= REVIEW_INTERVAL_DAYS[category]
}

export function isProgressDue(
  entry: ProgressEntry | undefined,
  category: ProgressCategory,
  nowMs: number,
): boolean {
  if (!entry) return false
  if (entry.status === 'review') return true
  return isExpiredDone(entry, category, nowMs)
}

export function getUpdatedTimestamp(entry: ProgressEntry | undefined): number {
  if (!entry) return Number.MAX_SAFE_INTEGER
  const ts = Date.parse(entry.updatedAt)
  return Number.isNaN(ts) ? 0 : ts
}

export function formatRelativeAge(iso: string, nowMs: number): string {
  const days = Math.floor(getDaysSince(iso, nowMs))
  if (days <= 0) return '今天'
  return `${days}天前`
}
