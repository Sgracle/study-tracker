import { useState } from 'react'
import { ALL_BAGU_TOPICS, ALL_CODETOP_PROBLEMS } from '../data/curriculum'
import type { DailyLog, ProgressMap } from '../types/dailyLog'
import { computeCurrentStreak } from '../types/dailyLog'
import { isProgressDue } from '../utils/spacedReview'

interface StatsBarProps {
  logs: DailyLog[]
  progressMap: ProgressMap
  userEmail: string
  onSignOut: () => Promise<void>
}

export function StatsBar({
  logs,
  progressMap,
  userEmail,
  onSignOut,
}: StatsBarProps) {
  const [expanded, setExpanded] = useState(false)
  const [nowMs] = useState(() => Date.now())

  const totalDays = logs.length
  const totalProblems = logs.reduce((sum, item) => sum + item.problems_solved, 0)
  const currentStreak = computeCurrentStreak(logs)

  const codetopSolvedCount = ALL_CODETOP_PROBLEMS.filter((item) => {
    const st = progressMap[item.key]?.status
    return st === 'done' || st === 'review'
  }).length

  const baguMasteredCount = ALL_BAGU_TOPICS.filter(
    (item) => progressMap[item.key]?.status === 'done',
  ).length

  const dueCount =
    ALL_CODETOP_PROBLEMS.filter((item) =>
      isProgressDue(progressMap[item.key], 'carl', nowMs),
    ).length +
    ALL_BAGU_TOPICS.filter((item) =>
      isProgressDue(progressMap[item.key], 'bagu', nowMs),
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
          <span className="stats-summary-chip">
            题单 {codetopSolvedCount}/{ALL_CODETOP_PROBLEMS.length}
          </span>
          <span className="stats-summary-chip">
            八股 {baguMasteredCount}/{ALL_BAGU_TOPICS.length}
          </span>
          <span className="stats-summary-chip">连卡 {currentStreak}天</span>
          {dueCount > 0 && (
            <span className="stats-summary-chip stats-summary-due">
              待复 {dueCount}
            </span>
          )}
        </div>
        <span className="stats-toggle-hint" aria-hidden="true">
          {expanded ? '▴' : '▾'}
        </span>
      </button>

      {expanded && (
        <div className="stats-expanded-wrap">
          <div className="stats-grid">
            <article className="card stat-card">
              <span className="stat-label">累计刷题</span>
              <strong className="stat-value">{totalProblems}</strong>
            </article>

            <article className="card stat-card">
              <span className="stat-label">CodeTop 100</span>
              <strong className="stat-value">
                {codetopSolvedCount}
                <span className="stat-total">
                  {' '}
                  / {ALL_CODETOP_PROBLEMS.length}
                </span>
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

          <div className="mobile-account-bar">
            <span className="user-email">{userEmail}</span>
            <button
              type="button"
              className="mini-btn"
              onClick={() => void onSignOut()}
            >
              退出
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
