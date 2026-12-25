import { useMemo, useState } from 'react'
import type { DailyLog, DailyLogDraft } from '../types/dailyLog'
import { getLocalDateString } from '../types/dailyLog'

interface StudyHeatmapProps {
  logs: DailyLog[]
  todayDraft?: DailyLogDraft
  weeks?: number
  onSelectDate?: (date: string) => void
}

interface HeatCell {
  date: string
  problems: number
  topics: number
  level: 0 | 1 | 2 | 3 | 4
  isToday: boolean
  isFuture: boolean
}

function computeLevel(problems: number, topics: number, hasText: boolean): 0 | 1 | 2 | 3 | 4 {
  const score = problems * 2 + topics + (hasText ? 1 : 0)
  if (score <= 0) return 0
  if (score <= 2) return 1
  if (score <= 5) return 2
  if (score <= 9) return 3
  return 4
}

export function StudyHeatmap({
  logs,
  todayDraft,
  weeks = 10,
  onSelectDate,
}: StudyHeatmapProps) {
  const [todayMs] = useState(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d.getTime()
  })

  const columns = useMemo(() => {
    const map = new Map<string, { problems: number; topics: number; hasText: boolean }>()
    for (const log of logs) {
      map.set(log.log_date, {
        problems: log.problems_solved,
        topics: (log.studied_topic_ids ?? []).length,
        hasText: Boolean(log.study_content.trim() || log.summary.trim()),
      })
    }
    if (todayDraft) {
      const prev = map.get(todayDraft.log_date)
      const problems = Math.max(prev?.problems ?? 0, todayDraft.problems_solved)
      const topics = Math.max(prev?.topics ?? 0, todayDraft.studied_topic_ids.length)
      const hasText = Boolean(
        prev?.hasText ||
          todayDraft.study_content.trim() ||
          todayDraft.summary.trim(),
      )
      map.set(todayDraft.log_date, { problems, topics, hasText })
    }

    const today = new Date(todayMs)
    const todayStr = getLocalDateString(today)

    // Align grid end to Sunday of the current week (Mon=0 ... Sun=6)
    const dow = (today.getDay() + 6) % 7
    const endDate = new Date(todayMs)
    endDate.setDate(today.getDate() + (6 - dow))

    const totalDays = weeks * 7
    const startDate = new Date(endDate)
    startDate.setDate(endDate.getDate() - (totalDays - 1))

    const cols: HeatCell[][] = []
    const cursor = new Date(startDate)

    for (let w = 0; w < weeks; w += 1) {
      const col: HeatCell[] = []
      for (let d = 0; d < 7; d += 1) {
        const dateStr = getLocalDateString(cursor)
        const isFuture = cursor.getTime() > todayMs
        const entry = map.get(dateStr)
        const problems = entry?.problems ?? 0
        const topics = entry?.topics ?? 0
        col.push({
          date: dateStr,
          problems,
          topics,
          level: isFuture
            ? 0
            : computeLevel(problems, topics, Boolean(entry?.hasText)),
          isToday: dateStr === todayStr,
          isFuture,
        })
        cursor.setDate(cursor.getDate() + 1)
      }
      cols.push(col)
    }

    return cols
  }, [logs, todayDraft, todayMs, weeks])

  const activeDays = columns.reduce(
    (sum, col) => sum + col.filter((c) => !c.isFuture && c.level > 0).length,
    0,
  )

  return (
    <div className="heatmap-card">
      <div className="heatmap-head">
        <span className="heatmap-meta">近 {weeks} 周 · 活跃 {activeDays} 天</span>
        <div className="heatmap-legend" aria-hidden="true">
          <span className="hm-cell hm-l0" />
          <span className="hm-cell hm-l1" />
          <span className="hm-cell hm-l2" />
          <span className="hm-cell hm-l3" />
          <span className="hm-cell hm-l4" />
        </div>
      </div>

      <div className="heatmap-grid" role="grid" aria-label="备考热力图">
        {columns.map((col, wIdx) => (
          <div key={wIdx} className="heatmap-col" role="row">
            {col.map((cell) => (
              <button
                key={cell.date}
                type="button"
                disabled={cell.isFuture || !onSelectDate}
                className={`hm-cell hm-l${cell.level} ${
                  cell.isToday ? 'hm-today' : ''
                } ${cell.isFuture ? 'hm-future' : ''}`}
                title={
                  cell.isFuture
                    ? cell.date
                    : `${cell.date} · 刷题 ${cell.problems} · 八股 ${cell.topics}`
                }
                aria-label={`${cell.date} 刷题 ${cell.problems} 题 八股 ${cell.topics} 项`}
                onClick={() => onSelectDate?.(cell.date)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
