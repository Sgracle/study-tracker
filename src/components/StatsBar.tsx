import { useEffect, useRef, useState } from 'react'
import { ALL_BAGU_TOPICS, ALL_CODETOP_PROBLEMS } from '../data/curriculum'
import type { DailyLog, DailyLogDraft, ProgressMap } from '../types/dailyLog'
import { computeCurrentStreak } from '../types/dailyLog'
import {
  getSoundEnabled,
  playTickFeedback,
  setSoundEnabled,
} from '../utils/feedback'
import { isProgressDue } from '../utils/spacedReview'
import { TrophyIcon, VolumeOffIcon, VolumeOnIcon } from './Icons'
import { StudyHeatmap } from './StudyHeatmap'

const DAILY_ALGO_TARGET = 3
const DAILY_BAGU_TARGET = 5

interface StatsBarProps {
  logs: DailyLog[]
  todayDraft: DailyLogDraft
  isDirty: boolean
  saving: boolean
  progressMap: ProgressMap
  todayAlgoCount: number
  todayBaguCount: number
  isOffline: boolean
  cachedProblemCount: number
  refreshingCache: boolean
  userEmail: string
  pkRank: number | null
  pkTotal: number
  onOpenPk: () => void
  onRefreshOfflineCache: () => Promise<void>
  onSaveDaily: () => Promise<void>
  onSignOut: () => Promise<void>
}

function DailyRingIcon({
  algoRatio,
  baguRatio,
  size = 22,
}: {
  algoRatio: number
  baguRatio: number
  size?: number
}) {
  const outerR = 9
  const innerR = 5.5
  const outerC = 2 * Math.PI * outerR
  const innerC = 2 * Math.PI * innerR
  const clampedAlgo = Math.min(1, Math.max(0, algoRatio))
  const clampedBagu = Math.min(1, Math.max(0, baguRatio))
  const allDone = clampedAlgo >= 1 && clampedBagu >= 1

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`daily-ring-svg ${allDone ? 'daily-ring-complete' : ''}`}
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r={outerR}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="2.4"
      />
      <circle
        cx="12"
        cy="12"
        r={outerR}
        fill="none"
        stroke={allDone || clampedAlgo >= 1 ? '#16a34a' : '#1f5eff'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={outerC}
        strokeDashoffset={outerC * (1 - clampedAlgo)}
        transform="rotate(-90 12 12)"
        className="daily-ring-arc"
      />
      <circle
        cx="12"
        cy="12"
        r={innerR}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="2.4"
      />
      <circle
        cx="12"
        cy="12"
        r={innerR}
        fill="none"
        stroke={allDone || clampedBagu >= 1 ? '#16a34a' : '#6b8e78'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={innerC}
        strokeDashoffset={innerC * (1 - clampedBagu)}
        transform="rotate(-90 12 12)"
        className="daily-ring-arc"
      />
    </svg>
  )
}

export function StatsBar({
  logs,
  todayDraft,
  isDirty,
  saving,
  progressMap,
  todayAlgoCount,
  todayBaguCount,
  isOffline,
  cachedProblemCount,
  refreshingCache,
  userEmail,
  pkRank,
  pkTotal,
  onOpenPk,
  onRefreshOfflineCache,
  onSaveDaily,
  onSignOut,
}: StatsBarProps) {
  const [expanded, setExpanded] = useState(false)
  const [nowMs] = useState(() => Date.now())
  const [soundOn, setSoundOn] = useState(() => getSoundEnabled())
  const containerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!expanded) return
    const startY = window.scrollY

    function onScroll() {
      if (Math.abs(window.scrollY - startY) > 12) {
        setExpanded(false)
      }
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setExpanded(false)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [expanded])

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

  const algoRatio = todayAlgoCount / DAILY_ALGO_TARGET
  const baguRatio = todayBaguCount / DAILY_BAGU_TARGET
  const dailyComplete = algoRatio >= 1 && baguRatio >= 1

  function handleToggleSound() {
    const next = !soundOn
    setSoundOn(next)
    setSoundEnabled(next)
    if (next) {
      playTickFeedback()
    }
  }

  return (
    <section
      ref={containerRef}
      className="stats-collapsible"
      aria-label="总体情况"
    >
      <div className="stats-bar-row">
        <button
          type="button"
          className="stats-toggle-bar"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <div className="stats-summary-inline">
            <DailyRingIcon algoRatio={algoRatio} baguRatio={baguRatio} size={22} />
            <span className="stats-summary-chip">
              题单 {codetopSolvedCount}/{ALL_CODETOP_PROBLEMS.length}
            </span>
            <span className="stats-summary-chip">
              八股 {baguMasteredCount}/{ALL_BAGU_TOPICS.length}
            </span>
            <span className="stats-summary-chip">连卡 {currentStreak}天</span>
            {isOffline && (
              <span className="stats-summary-chip stats-summary-offline">
                离线
              </span>
            )}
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

        <button
          type="button"
          className="stats-pk-btn"
          aria-label={
            pkRank && pkTotal > 0
              ? `打开好友 PK 榜（当前第 ${pkRank} 名，共 ${pkTotal} 人）`
              : '打开好友 PK 榜'
          }
          onClick={() => {
            setExpanded(false)
            onOpenPk()
          }}
        >
          <TrophyIcon className="ui-icon pk-btn-icon" />
          <span>{pkRank ? `PK #${pkRank}` : 'PK'}</span>
        </button>
      </div>

      {expanded && (
        <div className="stats-expanded-wrap stats-panel-flat">
          <div className={`stats-flat-row daily-ring-banner ${dailyComplete ? 'daily-ring-banner-done' : ''}`}>
            <div className="daily-ring-info">
              <DailyRingIcon algoRatio={algoRatio} baguRatio={baguRatio} size={32} />
              <div className="daily-ring-metrics">
                <strong>{dailyComplete ? '今日双环已完成' : '今日微目标'}</strong>
                <span className="muted">
                  算法 {Math.min(todayAlgoCount, DAILY_ALGO_TARGET)}/{DAILY_ALGO_TARGET} · 八股{' '}
                  {Math.min(todayBaguCount, DAILY_BAGU_TARGET)}/{DAILY_BAGU_TARGET}
                </span>
              </div>
            </div>

            {isDirty && (
              <button
                type="button"
                className="btn btn-primary btn-compact"
                disabled={saving}
                onClick={() => void onSaveDaily()}
              >
                {saving ? '保存中...' : '一键打卡'}
              </button>
            )}
          </div>

          <div className="stats-metric-strip">
            <div className="stats-metric-cell stats-metric-primary">
              <span className="stat-label">CodeTop 100</span>
              <strong className="stat-value">
                {codetopSolvedCount}
                <span className="stat-total">/{ALL_CODETOP_PROBLEMS.length}</span>
              </strong>
            </div>

            <div className="stats-metric-cell stats-metric-primary">
              <span className="stat-label">八股掌握</span>
              <strong className="stat-value">
                {baguMasteredCount}
                <span className="stat-total">/{ALL_BAGU_TOPICS.length}</span>
              </strong>
            </div>

            <div className="stats-metric-cell">
              <span className="stat-label">累计刷题</span>
              <strong className="stat-value-sub">{totalProblems}</strong>
            </div>

            <div className="stats-metric-cell">
              <span className="stat-label">打卡 / 连卡</span>
              <strong className="stat-value-sub">
                {totalDays}天 · {currentStreak}连
              </strong>
            </div>
          </div>

          <div className="stats-flat-heatmap">
            <StudyHeatmap logs={logs} todayDraft={todayDraft} weeks={10} />
          </div>

          <div className="stats-util-bar">
            <span className="user-email mobile-only-email">{userEmail}</span>
            <div className="stats-util-actions">
              <button
                type="button"
                className="mini-btn"
                disabled={refreshingCache || isOffline}
                onClick={() => void onRefreshOfflineCache()}
              >
                {refreshingCache
                  ? '缓存中...'
                  : `离线 ${cachedProblemCount} 题`}
              </button>
              <button
                type="button"
                className="mini-btn inline-icon-btn"
                onClick={handleToggleSound}
              >
                {soundOn ? <VolumeOnIcon /> : <VolumeOffIcon />}
                <span>{soundOn ? '音效开' : '音效关'}</span>
              </button>
              <button
                type="button"
                className="mini-btn mobile-only-logout"
                onClick={() => void onSignOut()}
              >
                退出
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
