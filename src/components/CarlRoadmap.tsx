import { useCallback, useState } from 'react'
import { loadProblemAnimation } from '../data/animations'
import type { ProblemAnimation } from '../data/animations'
import { ALL_BAGU_TOPICS, CODETOP_GROUPS } from '../data/curriculum'
import type { AlgoProblem } from '../data/curriculum'
import { loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
import { loadProblemStatement } from '../data/statements'
import type { ProblemStatement } from '../data/statements'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'
import { playTickFeedback } from '../utils/feedback'
import {
  getCachedProblemBundle,
  saveCachedProblemBundle,
} from '../utils/offlineCache'
import type { ResumeRecord, ResumeTab } from '../utils/resumeState'
import {
  formatRelativeAge,
  getUpdatedTimestamp,
  isExpiredDone,
  isProgressDue,
} from '../utils/spacedReview'
import { AlgoVisualizer } from './AlgoVisualizer'
import { CodeViewer } from './CodeViewer'
import { DsBasicsPanel } from './DsBasicsPanel'
import { ZapIcon } from './Icons'
import { ItemNoteInput } from './ItemNoteInput'
import { ProblemFocusView } from './ProblemFocusView'
import { TermText } from './TermText'

interface CarlRoadmapProps {
  progressMap: ProgressMap
  updatingKey: string | null
  todaySolvedIds: string[]
  isDirty: boolean
  savingDaily: boolean
  isOffline: boolean
  cachedProblemIds: string[]
  resumeRecord: ResumeRecord | null
  onProblemCached: () => void
  onUpdateProblemStatus: (
    problem: AlgoProblem,
    nextStatus: ProgressStatus | null,
  ) => Promise<void>
  onSaveNote: (itemKey: string, note: string) => Promise<void>
  onSaveDaily: () => Promise<void>
  onRecordResume: (record: Omit<ResumeRecord, 'updatedAt'>) => void
  onDismissResume: () => void
  onResumeBagu: (topicKey: string) => void
  onJumpFlash: () => void
}

type DetailTab = ResumeTab

const TODAY_TARGET_COUNT = 3

export function CarlRoadmap({
  progressMap,
  updatingKey,
  todaySolvedIds,
  isDirty,
  savingDaily,
  isOffline,
  cachedProblemIds,
  resumeRecord,
  onProblemCached,
  onUpdateProblemStatus,
  onSaveNote,
  onSaveDaily,
  onRecordResume,
  onDismissResume,
  onResumeBagu,
  onJumpFlash,
}: CarlRoadmapProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>('all')
  const [searchOpen, setSearchOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [nowMs] = useState(() => Date.now())
  const [focusState, setFocusState] = useState<{
    queue: AlgoProblem[]
    index: number
    tab?: ResumeTab
  } | null>(null)

  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({})
  const [detailTabs, setDetailTabs] = useState<Record<string, DetailTab>>({})
  const [clozeKeys, setClozeKeys] = useState<Record<string, boolean>>({})
  const [statements, setStatements] = useState<Record<string, ProblemStatement>>({})
  const [solutions, setSolutions] = useState<Record<string, SolutionDetail>>({})
  const [animations, setAnimations] = useState<Record<string, ProblemAnimation>>({})
  const [loadingKeys, setLoadingKeys] = useState<Record<string, boolean>>({})
  const [offlineMissKeys, setOfflineMissKeys] = useState<Record<string, boolean>>({})
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const groups = CODETOP_GROUPS
  const allTrackProblems = groups.flatMap((g) => g.problems)
  const dueProblems = allTrackProblems
    .filter((p) => isProgressDue(progressMap[p.key], 'carl', nowMs))
    .sort(
      (a, b) =>
        getUpdatedTimestamp(progressMap[a.key]) -
        getUpdatedTimestamp(progressMap[b.key]),
    )

  // Build deterministic 3-problem daily focus queue: solved today -> due (up to 2) -> unseen high-freq
  const todaySolvedSet = new Set(todaySolvedIds)
  const todayQueue: AlgoProblem[] = []
  const todayAdded = new Set<string>()
  const pushToday = (p: AlgoProblem) => {
    if (!todayAdded.has(p.key)) {
      todayAdded.add(p.key)
      todayQueue.push(p)
    }
  }
  for (const p of allTrackProblems) {
    if (todaySolvedSet.has(p.key)) pushToday(p)
  }
  let dueAdded = 0
  for (const p of dueProblems) {
    if (todayQueue.length >= TODAY_TARGET_COUNT || dueAdded >= 2) break
    if (!todayAdded.has(p.key)) {
      pushToday(p)
      dueAdded += 1
    }
  }
  for (const p of allTrackProblems) {
    if (todayQueue.length >= TODAY_TARGET_COUNT) break
    if (!progressMap[p.key] && !todayAdded.has(p.key)) {
      pushToday(p)
    }
  }

  const todayDoneCount = todayQueue.filter(
    (p) =>
      progressMap[p.key]?.status === 'done' &&
      !isExpiredDone(progressMap[p.key], 'carl', nowMs),
  ).length

  const dueBaguCount = ALL_BAGU_TOPICS.filter((t) =>
    isProgressDue(progressMap[t.key], 'bagu', nowMs),
  ).length

  const cachedSet = new Set(cachedProblemIds)
  const cachedProblems = allTrackProblems.filter((p) =>
    cachedSet.has(p.lcNumber),
  )

  const normalizedKeyword = keyword.trim().toLowerCase()
  const activeGroupKey =
    selectedGroup === 'due' && dueProblems.length === 0
      ? 'all'
      : selectedGroup === 'cached' && cachedProblems.length === 0
        ? 'all'
        : selectedGroup

  const visibleGroups =
    activeGroupKey === 'today'
      ? [{ id: 'today', title: '今日聚焦', problems: todayQueue }]
      : activeGroupKey === 'due'
        ? [{ id: 'due', title: '待复习', problems: dueProblems }]
        : activeGroupKey === 'cached'
          ? [{ id: 'cached', title: '离线缓存', problems: cachedProblems }]
          : groups.filter(
              (group) =>
                activeGroupKey === 'all' || group.id === activeGroupKey,
            )

  function cycleProblemStatus(problem: AlgoProblem) {
    const entry = progressMap[problem.key]
    const expired = isExpiredDone(entry, 'carl', nowMs)
    if (!entry || expired) {
      playTickFeedback()
      void onUpdateProblemStatus(problem, 'done')
    } else if (entry.status === 'done') {
      void onUpdateProblemStatus(problem, 'review')
    } else {
      void onUpdateProblemStatus(problem, null)
    }
  }

  const ensureAssetsLoaded = useCallback(
    async (lcNumber: string) => {
      let curStmt = statements[lcNumber] ?? null
      let curSol = solutions[lcNumber] ?? null
      let curAnim = animations[lcNumber] ?? null

      // Hydrate immediately from local offline cache (0ms weak-network resilience)
      if (!curStmt || !curSol || !curAnim) {
        const cached = getCachedProblemBundle(lcNumber)
        if (cached) {
          if (!curStmt && cached.statement) {
            curStmt = cached.statement
            setStatements((prev) => ({ ...prev, [lcNumber]: cached.statement! }))
          }
          if (!curSol && cached.solution) {
            curSol = cached.solution
            setSolutions((prev) => ({ ...prev, [lcNumber]: cached.solution! }))
          }
          if (!curAnim && cached.animation) {
            curAnim = cached.animation
            setAnimations((prev) => ({ ...prev, [lcNumber]: cached.animation! }))
          }
        }
      }

      const needStmt = !curStmt
      const needSol = !curSol
      const needAnim = !curAnim
      if ((!needStmt && !needSol && !needAnim) || loadingKeys[lcNumber]) return

      setOfflineMissKeys((prev) => ({ ...prev, [lcNumber]: false }))
      setLoadingKeys((prev) => ({ ...prev, [lcNumber]: true }))
      try {
        const [stmt, detail, anim] = await Promise.all([
          needStmt ? loadProblemStatement(lcNumber) : Promise.resolve(curStmt),
          needSol ? loadSolutionDetail(lcNumber) : Promise.resolve(curSol),
          needAnim ? loadProblemAnimation(lcNumber) : Promise.resolve(curAnim),
        ])
        if (stmt) {
          setStatements((prev) => ({ ...prev, [lcNumber]: stmt }))
        }
        if (detail) {
          setSolutions((prev) => ({ ...prev, [lcNumber]: detail }))
        }
        if (anim) {
          setAnimations((prev) => ({ ...prev, [lcNumber]: anim }))
        }
        saveCachedProblemBundle(lcNumber, stmt, detail, anim)
        onProblemCached()
      } catch {
        setOfflineMissKeys((prev) => ({ ...prev, [lcNumber]: true }))
      } finally {
        setLoadingKeys((prev) => ({ ...prev, [lcNumber]: false }))
      }
    },
    [animations, loadingKeys, onProblemCached, solutions, statements],
  )

  const recordProblemResume = useCallback(
    (problem: AlgoProblem, tab: ResumeTab) => {
      const label =
        problem.lcNumber === 'offer22'
          ? problem.title
          : `LC ${problem.lcNumber}. ${problem.title}`
      onRecordResume({
        kind: 'carl',
        key: problem.key,
        lcNumber: problem.lcNumber,
        title: label,
        detailTab: tab,
      })
    },
    [onRecordResume],
  )

  async function handleToggleProblem(problem: AlgoProblem) {
    const nextOpen = !expandedKeys[problem.key]
    setExpandedKeys((prev) => ({ ...prev, [problem.key]: nextOpen }))
    if (nextOpen) {
      recordProblemResume(problem, detailTabs[problem.key] ?? 'statement')
      await ensureAssetsLoaded(problem.lcNumber)
    }
  }

  function handleSelectDetailTab(problem: AlgoProblem, tab: DetailTab) {
    setDetailTabs((prev) => ({ ...prev, [problem.key]: tab }))
    recordProblemResume(problem, tab)
  }

  const currentVisibleProblems = visibleGroups.flatMap((group) =>
    group.problems.filter((problem) => {
      if (normalizedKeyword) {
        const target =
          `${problem.lcNumber} ${problem.title} ${problem.idea}`.toLowerCase()
        if (!target.includes(normalizedKeyword)) return false
      }
      return true
    }),
  )

  function openFocusOnProblem(problem?: AlgoProblem, tab?: ResumeTab) {
    const queue =
      currentVisibleProblems.length > 0
        ? currentVisibleProblems
        : allTrackProblems
    if (queue.length === 0) return

    let idx = 0
    if (problem) {
      const found = queue.findIndex((p) => p.key === problem.key)
      if (found >= 0) {
        idx = found
      } else {
        const allIdx = allTrackProblems.findIndex((p) => p.key === problem.key)
        setFocusState({
          queue: allTrackProblems,
          index: Math.max(0, allIdx),
          tab: tab ?? detailTabs[problem.key] ?? 'statement',
        })
        return
      }
    } else {
      const firstUnfinished = queue.findIndex(
        (p) =>
          progressMap[p.key]?.status !== 'done' ||
          isExpiredDone(progressMap[p.key], 'carl', nowMs),
      )
      idx = firstUnfinished >= 0 ? firstUnfinished : 0
    }

    setFocusState({
      queue,
      index: idx,
      tab: tab ?? (problem ? detailTabs[problem.key] : 'statement'),
    })
  }

  function handleResumeClick() {
    if (!resumeRecord) return
    if (resumeRecord.kind === 'bagu') {
      onResumeBagu(resumeRecord.key)
      return
    }
    const matched = allTrackProblems.find((p) => p.key === resumeRecord.key)
    if (matched) {
      openFocusOnProblem(matched, resumeRecord.detailTab ?? 'statement')
    }
  }

  function handleJumpFromBasics(lcNumber: string) {
    const matched = allTrackProblems.find((p) => p.lcNumber === lcNumber)
    if (!matched) return
    openFocusOnProblem(matched, 'anim')
  }

  if (focusState) {
    return (
      <ProblemFocusView
        queue={focusState.queue}
        initialIndex={focusState.index}
        initialTab={focusState.tab}
        progressMap={progressMap}
        updatingKey={updatingKey}
        statements={statements}
        solutions={solutions}
        animations={animations}
        loadingKeys={loadingKeys}
        offlineMissKeys={offlineMissKeys}
        onEnsureLoaded={ensureAssetsLoaded}
        onUpdateStatus={onUpdateProblemStatus}
        onSaveNote={onSaveNote}
        onRecordResume={recordProblemResume}
        onExit={() => setFocusState(null)}
      />
    )
  }

  async function handleCopyCode(problemKey: string, code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedKey(problemKey)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === problemKey ? null : prev))
      }, 1500)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <section className="card curriculum-card roadmap-clean-card">
      <div className="roadmap-pill-header">
        <div className="chapter-pills roadmap-pills" role="tablist" aria-label="范围筛选">
          {isOffline && cachedProblems.length > 0 && (
            <button
              type="button"
              className={`pill pill-due ${activeGroupKey === 'cached' ? 'pill-due-active' : ''}`}
              onClick={() => setSelectedGroup('cached')}
            >
              离线可读 {cachedProblems.length}
            </button>
          )}
          <button
            type="button"
            className={`pill pill-today ${activeGroupKey === 'today' ? 'pill-today-active' : ''}`}
            onClick={() => setSelectedGroup('today')}
          >
            今日 {todayDoneCount}/{todayQueue.length}
          </button>
          <button
            type="button"
            className={`pill pill-basics ${activeGroupKey === 'basics' ? 'pill-basics-active' : ''}`}
            onClick={() => setSelectedGroup('basics')}
          >
            基础
          </button>
          {dueProblems.length > 0 && (
            <button
              type="button"
              className={`pill pill-due ${activeGroupKey === 'due' ? 'pill-due-active' : ''}`}
              onClick={() => setSelectedGroup('due')}
            >
              待复习 {dueProblems.length}
            </button>
          )}
          <button
            type="button"
            className={`pill ${activeGroupKey === 'all' ? 'pill-active' : ''}`}
            onClick={() => setSelectedGroup('all')}
          >
            全部
          </button>
          {groups.map((group) => {
            const doneInGroup = group.problems.filter(
              (p) => progressMap[p.key]?.status === 'done',
            ).length
            const pct =
              group.problems.length > 0
                ? Math.round((doneInGroup / group.problems.length) * 100)
                : 0
            return (
              <button
                key={group.id}
                type="button"
                className={`pill pill-meter ${activeGroupKey === group.id ? 'pill-active' : ''} ${pct === 100 ? 'pill-meter-full' : ''}`}
                onClick={() => setSelectedGroup(group.id)}
              >
                <span>{group.title}</span>
                {pct > 0 && (
                  <span
                    className="pill-meter-bar"
                    style={{ width: `${pct}%` }}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="focus-launch-btn"
          aria-label="进入单题专注连刷模式"
          title="单题专注连刷"
          onClick={() => openFocusOnProblem()}
        >
          专注
        </button>

        <button
          type="button"
          className={`search-icon-btn ${searchOpen || keyword ? 'search-icon-btn-active' : ''}`}
          aria-label="搜索题目"
          aria-expanded={searchOpen || Boolean(keyword)}
          onClick={() => {
            if (searchOpen && !keyword) {
              setSearchOpen(false)
            } else if (keyword) {
              setKeyword('')
              setSearchOpen(false)
            } else {
              setSearchOpen(true)
            }
          }}
        >
          {searchOpen || keyword ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          )}
        </button>
      </div>

      {(searchOpen || keyword) && (
        <input
          type="search"
          autoFocus
          enterKeyHint="search"
          className="search-input roadmap-search-input"
          placeholder="题号或名称"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      )}

      {resumeRecord && !expandedKeys[resumeRecord.key] && (
        <div className="resume-strip">
          <button
            type="button"
            className="resume-strip-btn"
            onClick={handleResumeClick}
          >
            <span className="resume-dot" aria-hidden="true" />
            <span className="resume-text">继续 · {resumeRecord.title}</span>
            <span className="resume-arrow" aria-hidden="true">
              →
            </span>
          </button>
          <button
            type="button"
            className="resume-dismiss"
            aria-label="关闭继续学习提示"
            onClick={onDismissResume}
          >
            ×
          </button>
        </div>
      )}

      {activeGroupKey === 'basics' ? (
        <DsBasicsPanel onJumpToProblem={handleJumpFromBasics} />
      ) : (
        <div className="chapter-groups roadmap-list-wrap">
        {visibleGroups.map((group) => {
          const filteredProblems = group.problems.filter((problem) => {
            if (normalizedKeyword) {
              const target =
                `${problem.lcNumber} ${problem.title} ${problem.idea}`.toLowerCase()
              if (!target.includes(normalizedKeyword)) return false
            }
            return true
          })

          if (filteredProblems.length === 0) return null

          return (
            <div key={group.id} className="chapter-block">
              <ul className="problem-list">
                {filteredProblems.map((problem) => {
                  const expanded = Boolean(expandedKeys[problem.key])
                  const activeDetailTab = detailTabs[problem.key] ?? 'statement'
                  const stmt = statements[problem.lcNumber]
                  const detail = solutions[problem.lcNumber]
                  const anim = animations[problem.lcNumber]
                  const isLoading = Boolean(loadingKeys[problem.lcNumber])
                  const entry = progressMap[problem.key]
                  const status = entry?.status ?? null
                  const expired = isExpiredDone(entry, 'carl', nowMs)
                  const due = isProgressDue(entry, 'carl', nowMs)
                  const busy = updatingKey === problem.key

                  const displayTitle =
                    problem.lcNumber === 'offer22'
                      ? problem.title
                      : `LC ${problem.lcNumber}. ${problem.title}`

                  return (
                    <li
                      key={problem.key}
                      className={`problem-card problem-study-card ${
                        expanded ? 'problem-card-open' : ''
                      } ${
                        status === 'done' && !expired
                          ? 'problem-study-done'
                          : due
                            ? 'problem-study-due'
                            : ''
                      }`}
                    >
                      <div className="problem-row-shell">
                        <button
                          type="button"
                          disabled={busy}
                          className={`problem-status-dot ${
                            expired
                              ? 'dot-due'
                              : status === 'done'
                                ? 'dot-done'
                                : status === 'review'
                                  ? 'dot-review'
                                  : ''
                          }`}
                          aria-label={
                            expired
                              ? `复测确认 ${displayTitle}`
                              : status === 'done'
                                ? `已掌握 ${displayTitle}`
                                : status === 'review'
                                  ? `待复盘 ${displayTitle}`
                                  : `标记已掌握 ${displayTitle}`
                          }
                          title={
                            expired
                              ? '到期复测（点击刷新掌握）'
                              : status === 'done'
                                ? '已掌握（点击切为待复盘）'
                                : status === 'review'
                                  ? '待复盘（点击清除状态）'
                                  : '标记已掌握（自动记入今日打卡）'
                          }
                          onClick={() => cycleProblemStatus(problem)}
                        >
                          {status === 'done' && !expired ? '✓' : due ? '↻' : ''}
                        </button>

                        <button
                          type="button"
                          className="problem-row-trigger"
                          aria-expanded={expanded}
                          onClick={() => void handleToggleProblem(problem)}
                        >
                          <div className="problem-info">
                            {problem.codetopRank && (
                              <span className="rank-tag">#{problem.codetopRank}</span>
                            )}
                            <span
                              className={`diff-tag ${
                                problem.difficulty === '简单'
                                  ? 'diff-easy'
                                  : problem.difficulty === '中等'
                                    ? 'diff-medium'
                                    : 'diff-hard'
                              }`}
                            >
                              {problem.difficulty}
                            </span>
                            {problem.codetopFreq && (
                              <span
                                className={`freq-tag ${
                                  problem.frequency === '极高频'
                                    ? 'freq-hot'
                                    : 'freq-normal'
                                }`}
                              >
                                ×{problem.codetopFreq}
                              </span>
                            )}
                            {due && entry && (
                              <span className="problem-age-tag">
                                {formatRelativeAge(entry.updatedAt, nowMs)}
                              </span>
                            )}
                            {entry?.note && (
                              <span
                                className="problem-note-dot"
                                title={entry.note}
                                aria-label="含个人备忘"
                              />
                            )}
                            <span className="problem-title-text">{displayTitle}</span>
                          </div>

                          <span className="problem-expand-cue" aria-hidden="true">
                            {expanded ? '▴' : '▾'}
                          </span>
                        </button>
                      </div>

                      {expanded && (
                        <div className="solution-drawer">
                          <div className="solution-drawer-bar">
                            <div className="segmented study-tabs-4">
                              {(
                                [
                                  ['statement', '题目'],
                                  ['anim', '动图'],
                                  ['guide', '精讲'],
                                  ['code', 'Java'],
                                ] as const
                              ).map(([tabId, label]) => (
                                <button
                                  key={tabId}
                                  type="button"
                                  className={`seg-btn ${
                                    activeDetailTab === tabId
                                      ? 'seg-btn-active'
                                      : ''
                                  }`}
                                  onClick={() =>
                                    handleSelectDetailTab(problem, tabId)
                                  }
                                >
                                  {label}
                                </button>
                              ))}
                            </div>

                            <div className="drawer-util-actions">
                              <button
                                type="button"
                                className="mini-btn"
                                onClick={() =>
                                  openFocusOnProblem(problem, activeDetailTab)
                                }
                              >
                                专注
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                className={`mini-btn ${
                                  status === 'done' && !expired
                                    ? 'mini-btn-done'
                                    : ''
                                }`}
                                onClick={() => {
                                  const next =
                                    status === 'done' && !expired ? null : 'done'
                                  if (next === 'done') playTickFeedback()
                                  void onUpdateProblemStatus(problem, next)
                                }}
                              >
                                {expired
                                  ? '✓ 复测已会'
                                  : status === 'done'
                                    ? '✓ 已会'
                                    : '已会'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                className={`mini-btn ${
                                  status === 'review' ? 'mini-btn-review' : ''
                                }`}
                                onClick={() =>
                                  void onUpdateProblemStatus(
                                    problem,
                                    status === 'review' ? null : 'review',
                                  )
                                }
                              >
                                {status === 'review' ? '↻ 待复' : '待复'}
                              </button>
                              {activeDetailTab === 'code' && detail && (
                                <>
                                  <button
                                    type="button"
                                    className={`mini-btn ${
                                      clozeKeys[problem.key]
                                        ? 'mini-btn-explain-open'
                                        : ''
                                    }`}
                                    onClick={() =>
                                      setClozeKeys((prev) => ({
                                        ...prev,
                                        [problem.key]: !prev[problem.key],
                                      }))
                                    }
                                  >
                                    {clozeKeys[problem.key] ? '原码' : '挖空'}
                                  </button>
                                  <button
                                    type="button"
                                    className="mini-btn"
                                    onClick={() =>
                                      void handleCopyCode(
                                        problem.key,
                                        detail.javaCode,
                                      )
                                    }
                                  >
                                    {copiedKey === problem.key
                                      ? '已复制 ✓'
                                      : '复制'}
                                  </button>
                                </>
                              )}
                              <a
                                href={`https://leetcode.cn/problems/${problem.slug}/`}
                                target="_blank"
                                rel="noreferrer"
                                className="mini-btn drawer-lc-link"
                              >
                                力扣 ↗
                              </a>
                            </div>
                          </div>

                          {activeDetailTab === 'statement' ? (
                            offlineMissKeys[problem.lcNumber] && !stmt ? (
                              <p className="muted">当前弱网/离线，该题尚未缓存到本地。</p>
                            ) : isLoading || !stmt ? (
                              <p className="muted">加载中...</p>
                            ) : (
                              <div className="statement-box">
                                <p className="statement-desc">
                                  <TermText text={stmt.description} />
                                </p>
                                <div className="example-list">
                                  {stmt.examples.map((ex, idx) => (
                                    <div key={idx} className="example-card">
                                      <div className="example-line">
                                        <strong>输入</strong>
                                        <code>{ex.input}</code>
                                      </div>
                                      <div className="example-line">
                                        <strong>输出</strong>
                                        <code>{ex.output}</code>
                                      </div>
                                      {ex.note && (
                                        <p className="example-note">
                                          <TermText text={ex.note} />
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                                <p className="constraints-line">
                                  {stmt.constraints}
                                </p>
                              </div>
                            )
                          ) : activeDetailTab === 'anim' ? (
                            anim ? (
                              <AlgoVisualizer
                                key={problem.key}
                                animation={anim}
                              />
                            ) : offlineMissKeys[problem.lcNumber] ? (
                              <p className="muted">当前弱网/离线，该题动图尚未缓存。</p>
                            ) : (
                              <p className="muted">加载中...</p>
                            )
                          ) : offlineMissKeys[problem.lcNumber] && !detail ? (
                            <p className="muted">当前弱网/离线，该题精讲尚未缓存。</p>
                          ) : isLoading || !detail ? (
                            <p className="muted">加载中...</p>
                          ) : activeDetailTab === 'guide' ? (
                            <div className="guide-sections">
                              <div className="guide-section">
                                <span className="explain-heading">思路</span>
                                <p className="explain-text">
                                  <TermText text={detail.intuition} />
                                </p>
                              </div>

                              <div className="guide-section">
                                <span className="explain-heading">步骤</span>
                                <ol className="guide-steps">
                                  {detail.steps.map((step, idx) => (
                                    <li key={idx}>
                                      <TermText text={step} />
                                    </li>
                                  ))}
                                </ol>
                              </div>

                              <div className="guide-section">
                                <span className="explain-heading">边界</span>
                                <ul className="explain-bullets">
                                  {detail.pitfalls.map((pitfall, idx) => (
                                    <li key={idx}>
                                      <TermText text={pitfall} />
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <p className="explain-meta">
                                <TermText text={problem.complexity} />
                              </p>
                            </div>
                          ) : (
                            <CodeViewer
                              key={`${problem.key}-${Boolean(clozeKeys[problem.key])}`}
                              code={detail.javaCode}
                              clozeMode={Boolean(clozeKeys[problem.key])}
                            />
                          )}

                          <ItemNoteInput
                            key={`${problem.key}:${entry?.note ?? ''}`}
                            initialNote={entry?.note ?? ''}
                            onSaveNote={(note) => onSaveNote(problem.key, note)}
                          />
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}

        {activeGroupKey === 'today' && (
          <div className="today-actions-row">
            <button
              type="button"
              className="today-flash-bar"
              onClick={onJumpFlash}
            >
              <span className="inline-icon-btn">
                <ZapIcon />
                <span>
                  八股速刷{dueBaguCount > 0 ? ` · 待复 ${dueBaguCount}` : ' · 10 张'}
                </span>
              </span>
              <span aria-hidden="true">→</span>
            </button>
            {isDirty && (
              <button
                type="button"
                className="btn btn-primary today-save-btn"
                disabled={savingDaily}
                onClick={() => void onSaveDaily()}
              >
                {savingDaily ? '保存中...' : '一键打卡'}
              </button>
            )}
          </div>
        )}
      </div>
      )}
    </section>
  )
}
