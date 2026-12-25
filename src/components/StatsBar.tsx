import { useState } from 'react'
import { ALL_BAGU_TOPICS, ALL_CODETOP_PROBLEMS } from '../data/curriculum'
import type { DailyLog, ProgressMap } from '../types/dailyLog'
import { computeCurrentStreak } from '../types/dailyLog'

interface StatsBarProps {
  logs: DailyLog[]
  progressMap: ProgressMap
}

export function StatsBar({ logs, progressMap }: StatsBarProps) {
  const [expanded, setExpanded] = useState(false)

  const totalDays = logs.length
  const totalProblems = logs.reduce((sum, item) => sum + item.problems_solved, 0)
  const currentStreak = computeCurrentStreak(logs)

  const codetopSolvedCount = ALL_CODETOP_PROBLEMS.filter(
    (item) =>
      progressMap[item.key] === 'done' || progressMap[item.key] === 'review',
  ).length

  const baguMasteredCount = ALL_BAGU_TOPICS.filter(
    (item) => progressMap[item.key] === 'done',
  ).length

  return (
    <section className="stats-collapsible" aria-label="总体情况">
      <button
        type="button"
        className="stats-toggle-bar"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="stats-summary-inline">
          <span className="stats-summary-chip">刷题 {totalProblems}</span>
          <span className="stats-summary-chip">
            八股 {baguMasteredCount}/{ALL_BAGU_TOPICS.length}
          </span>
          <span className="stats-summary-chip">连卡 {currentStreak}天</span>
        </div>
        <span className="stats-toggle-hint" aria-hidden="true">
          {expanded ? '▴' : '▾'}
        </span>
      </button>

      {expanded && (
        <div className="stats-grid">
          <article className="card stat-card">
            <span className="stat-label">累计刷题</span>
            <strong className="stat-value">{totalProblems}</strong>
          </article>

          <article className="card stat-card">
            <span className="stat-label">CodeTop 100</span>
            <strong className="stat-value">
              {codetopSolvedCount}
              <span className="stat-total"> / {ALL_CODETOP_PROBLEMS.length}</span>
            </strong>
          </article>

          <article className="card stat-card">
            <span className="stat-label">Java 八股</span>
            <strong className="stat-value">
              {baguMasteredCount}
              <span className="stat-total"> / {ALL_BAGU_TOPICS.length}</span>
            </strong>
          </article>

          <article className="card stat-card">
            <span className="stat-label">打卡 / 连卡</span>
            <strong className="stat-value">
              {totalDays}
              <span className="stat-total"> 天 · {currentStreak} 连卡</span>
            </strong>
          </article>
        </div>
      )}
    </section>
  )
}
