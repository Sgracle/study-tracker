import { useEffect, useState } from 'react'
import type { ProblemAnimation } from '../data/animations'
import type { AlgoProblem } from '../data/curriculum'
import type { SolutionDetail } from '../data/solutions'
import type { ProblemStatement } from '../data/statements'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'
import { playStepFeedback, playTickFeedback } from '../utils/feedback'
import type { ResumeTab } from '../utils/resumeState'
import { isExpiredDone } from '../utils/spacedReview'
import { AlgoVisualizer } from './AlgoVisualizer'
import { CodeViewer } from './CodeViewer'
import { ItemNoteInput } from './ItemNoteInput'
import { TermText } from './TermText'

interface ProblemFocusViewProps {
  queue: AlgoProblem[]
  initialIndex: number
  initialTab?: ResumeTab
  progressMap: ProgressMap
  updatingKey: string | null
  statements: Record<string, ProblemStatement>
  solutions: Record<string, SolutionDetail>
  animations: Record<string, ProblemAnimation>
  loadingKeys: Record<string, boolean>
  offlineMissKeys: Record<string, boolean>
  onEnsureLoaded: (lcNumber: string) => Promise<void>
  onUpdateStatus: (
    problem: AlgoProblem,
    nextStatus: ProgressStatus | null,
  ) => Promise<void>
  onSaveNote: (itemKey: string, note: string) => Promise<void>
  onRecordResume: (problem: AlgoProblem, tab: ResumeTab) => void
  onExit: () => void
}

export function ProblemFocusView({
  queue,
  initialIndex,
  initialTab = 'statement',
  progressMap,
  updatingKey,
  statements,
  solutions,
  animations,
  loadingKeys,
  offlineMissKeys,
  onEnsureLoaded,
  onUpdateStatus,
  onSaveNote,
  onRecordResume,
  onExit,
}: ProblemFocusViewProps) {
  const [index, setIndex] = useState(() =>
    Math.max(0, Math.min(queue.length - 1, initialIndex)),
  )
  const [activeTab, setActiveTab] = useState<ResumeTab>(initialTab)
  const [clozeMode, setClozeMode] = useState(false)
  const [copied, setCopied] = useState(false)
  const [nowMs] = useState(() => Date.now())

  const safeIndex = Math.max(0, Math.min(queue.length - 1, index))
  const problem = queue[safeIndex]

  useEffect(() => {
    if (!problem) return
    void onEnsureLoaded(problem.lcNumber)
    onRecordResume(problem, activeTab)
  }, [activeTab, onEnsureLoaded, onRecordResume, problem])

  if (!problem) {
    return (
      <section className="card focus-card">
        <button type="button" className="mini-btn" onClick={onExit}>
          ← 返回列表
        </button>
        <p className="muted">当前列表为空。</p>
      </section>
    )
  }

  const stmt = statements[problem.lcNumber]
  const detail = solutions[problem.lcNumber]
  const anim = animations[problem.lcNumber]
  const isLoading = Boolean(loadingKeys[problem.lcNumber])
  const isOfflineMiss = Boolean(offlineMissKeys[problem.lcNumber])
  const entry = progressMap[problem.key]
  const status = entry?.status ?? null
  const expired = isExpiredDone(entry, 'carl', nowMs)
  const busy = updatingKey === problem.key

  const displayTitle =
    problem.lcNumber === 'offer22'
      ? problem.title
      : `LC ${problem.lcNumber}. ${problem.title}`

  function goTo(nextIdx: number) {
    if (nextIdx < 0 || nextIdx >= queue.length) return
    playStepFeedback()
    setIndex(nextIdx)
    setActiveTab('statement')
    setClozeMode(false)
    setCopied(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleCopy() {
    if (!detail) return
    try {
      await navigator.clipboard.writeText(detail.javaCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <section className="card focus-card view-enter">
      <header className="focus-topbar">
        <button type="button" className="mini-btn" onClick={onExit}>
          ← 列表
        </button>

        <div className="focus-progress-meta">
          <span className="focus-counter">
            {safeIndex + 1} / {queue.length}
          </span>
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
        </div>

        <a
          href={`https://leetcode.cn/problems/${problem.slug}/`}
          target="_blank"
          rel="noreferrer"
          className="mini-btn drawer-lc-link"
        >
          力扣 ↗
        </a>
      </header>

      <h2 className="focus-title">{displayTitle}</h2>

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
              className={`seg-btn ${activeTab === tabId ? 'seg-btn-active' : ''}`}
              onClick={() => setActiveTab(tabId)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'code' && detail && (
          <div className="drawer-util-actions">
            <button
              type="button"
              className={`mini-btn ${clozeMode ? 'mini-btn-explain-open' : ''}`}
              onClick={() => setClozeMode((prev) => !prev)}
            >
              {clozeMode ? '原码' : '挖空'}
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={() => void handleCopy()}
            >
              {copied ? '已复制 ✓' : '复制'}
            </button>
          </div>
        )}
      </div>

      <div className="focus-body">
        {activeTab === 'statement' ? (
          isOfflineMiss && !stmt ? (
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
              <p className="constraints-line">{stmt.constraints}</p>
            </div>
          )
        ) : activeTab === 'anim' ? (
          anim ? (
            <AlgoVisualizer key={problem.key} animation={anim} />
          ) : isOfflineMiss ? (
            <p className="muted">当前弱网/离线，该题动图尚未缓存。</p>
          ) : (
            <p className="muted">加载中...</p>
          )
        ) : isOfflineMiss && !detail ? (
          <p className="muted">当前弱网/离线，该题精讲尚未缓存。</p>
        ) : isLoading || !detail ? (
          <p className="muted">加载中...</p>
        ) : activeTab === 'guide' ? (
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
            key={`${problem.key}-${clozeMode}`}
            code={detail.javaCode}
            clozeMode={clozeMode}
          />
        )}

        <ItemNoteInput
          key={`${problem.key}:${entry?.note ?? ''}`}
          initialNote={entry?.note ?? ''}
          onSaveNote={(note) => onSaveNote(problem.key, note)}
        />
      </div>

      <footer className="focus-footer">
        <button
          type="button"
          className="btn btn-secondary focus-nav-btn"
          disabled={safeIndex <= 0}
          onClick={() => goTo(safeIndex - 1)}
        >
          ‹ 上一题
        </button>

        <div className="focus-status-group">
          <button
            type="button"
            disabled={busy}
            className={`btn focus-status-btn ${
              status === 'done' && !expired ? 'focus-btn-done' : 'btn-secondary'
            }`}
            onClick={() => {
              const next = status === 'done' && !expired ? null : 'done'
              if (next === 'done') playTickFeedback()
              void onUpdateStatus(problem, next)
            }}
          >
            {expired ? '✓ 复测已会' : status === 'done' ? '✓ 已会' : '已会'}
          </button>
          <button
            type="button"
            disabled={busy}
            className={`btn focus-status-btn ${
              status === 'review' ? 'focus-btn-review' : 'btn-secondary'
            }`}
            onClick={() =>
              void onUpdateStatus(problem, status === 'review' ? null : 'review')
            }
          >
            {status === 'review' ? '↻ 待复' : '待复'}
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary focus-nav-btn"
          disabled={safeIndex >= queue.length - 1}
          onClick={() => goTo(safeIndex + 1)}
        >
          下一题 ›
        </button>
      </footer>
    </section>
  )
}
