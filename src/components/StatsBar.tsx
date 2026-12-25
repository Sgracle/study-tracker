import { ALL_BAGU_TOPICS, ALL_CODETOP_PROBLEMS } from '../data/curriculum'
import type { DailyLog, ProgressMap } from '../types/dailyLog'
import { computeCurrentStreak } from '../types/dailyLog'

interface StatsBarProps {
  logs: DailyLog[]
  progressMap: ProgressMap
}

export function StatsBar({ logs, progressMap }: StatsBarProps) {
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
    <section className="stats-grid" aria-label="学习统计">
      <article className="card stat-card">
        <span className="stat-label">累计刷题量</span>
        <strong className="stat-value">{totalProblems}</strong>
        <span className="stat-unit">题（按每日记录汇总）</span>
      </article>

      <article className="card stat-card">
        <span className="stat-label">CodeTop Top 100</span>
        <strong className="stat-value">
          {codetopSolvedCount}
          <span className="stat-total"> / {ALL_CODETOP_PROBLEMS.length}</span>
        </strong>
        <span className="stat-unit">官网考频前 100 已刷</span>
      </article>

      <article className="card stat-card">
        <span className="stat-label">Java 八股掌握</span>
        <strong className="stat-value">
          {baguMasteredCount}
          <span className="stat-total"> / {ALL_BAGU_TOPICS.length}</span>
        </strong>
        <span className="stat-unit">高频专题已掌握</span>
      </article>

      <article className="card stat-card">
        <span className="stat-label">打卡 / 连续天数</span>
        <strong className="stat-value">
          {totalDays}
          <span className="stat-total"> 天（连卡 {currentStreak} 天）</span>
        </strong>
        <span className="stat-unit">保持稳定备考节奏</span>
      </article>
    </section>
  )
}
