import { useEffect, useState } from 'react'
import { ALL_CODETOP_PROBLEMS, JAVA_BAGU_MODULES } from '../data/curriculum'
import type { AlgoProblem, BaguTopic } from '../data/curriculum'
import { loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
import { loadProblemStatement } from '../data/statements'
import type { ProblemStatement } from '../data/statements'
import type {
  ProgressCategory,
  ProgressMap,
  ProgressStatus,
} from '../types/dailyLog'
import {
  playCompleteFeedback,
  playSlashFeedback,
  playStepFeedback,
} from '../utils/feedback'
import { getCachedProblemBundle } from '../utils/offlineCache'
import { isProgressDue } from '../utils/spacedReview'
import { TermText } from './TermText'

interface MockInterviewProps {
  activeDate: string
  progressMap: ProgressMap
  updatingKey: string | null
  onUpdateStatus: (
    itemKey: string,
    category: ProgressCategory,
    nextStatus: ProgressStatus | null,
  ) => Promise<void>
  onRecordRoundToDaily: (slashedBagus: BaguTopic[], solvedAlgo?: AlgoProblem) => void
}

type MockTrack = 'mixed' | 'java' | 'llm'

type MockQuestion =
  | {
      kind: 'algo'
      key: string
      label: string
      targetSec: number
      problem: AlgoProblem
    }
  | {
      kind: 'bagu'
      key: string
      label: string
      targetSec: number
      moduleTitle: string
      topic: BaguTopic
    }

interface MockResult {
  question: MockQuestion
  passed: boolean
  elapsedSec: number
}

const TRACK_LABELS: Record<MockTrack, string> = {
  mixed: '综合一面',
  java: 'Java 后端',
  llm: '大模型 / Agent',
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildMockSession(
  track: MockTrack,
  progressMap: ProgressMap,
): MockQuestion[] {
  const nowMs = Date.now()
  const algoPool = ALL_CODETOP_PROBLEMS.slice(0, 60)
  const dueAlgos = algoPool.filter((p) =>
    isProgressDue(progressMap[p.key], 'carl', nowMs),
  )
  const unseenAlgos = algoPool.filter((p) => !progressMap[p.key])
  const chosenAlgo =
    shuffle(dueAlgos)[0] ?? shuffle(unseenAlgos)[0] ?? shuffle(algoPool)[0]

  const llmModuleIds = new Set(['llm-core', 'llm-agent', 'llm-scenarios'])
  const candidateModules = JAVA_BAGU_MODULES.filter((mod) => {
    if (track === 'llm') return llmModuleIds.has(mod.id)
    if (track === 'java') return !llmModuleIds.has(mod.id)
    return true
  })

  // Pick a primary module for 2-3 follow-up chain questions, simulating real interview deep-dive
  const primaryMod = shuffle(candidateModules)[0] ?? JAVA_BAGU_MODULES[0]
  const allTrackTopics = candidateModules.flatMap((m) =>
    m.topics.map((t) => ({ moduleTitle: m.title, topic: t })),
  )
  const primaryTopics = primaryMod.topics.map((t) => ({
    moduleTitle: primaryMod.title,
    topic: t,
  }))

  const prioritize = <T extends { topic: BaguTopic }>(list: T[]) => {
    const due = shuffle(
      list.filter((item) =>
        isProgressDue(progressMap[item.topic.key], 'bagu', nowMs),
      ),
    )
    const unseen = shuffle(list.filter((item) => !progressMap[item.topic.key]))
    const rest = shuffle(
      list.filter(
        (item) =>
          progressMap[item.topic.key]?.status === 'done' &&
          !isProgressDue(progressMap[item.topic.key], 'bagu', nowMs),
      ),
    )
    return [...due, ...unseen, ...rest]
  }

  const pickedBagus: { moduleTitle: string; topic: BaguTopic }[] = []
  const seenKeys = new Set<string>()
  for (const item of prioritize(primaryTopics)) {
    if (pickedBagus.length >= 2) break
    seenKeys.add(item.topic.key)
    pickedBagus.push(item)
  }
  for (const item of prioritize(allTrackTopics)) {
    if (pickedBagus.length >= 3) break
    if (!seenKeys.has(item.topic.key)) {
      seenKeys.add(item.topic.key)
      pickedBagus.push(item)
    }
  }

  const questions: MockQuestion[] = [
    {
      kind: 'algo',
      key: chosenAlgo.key,
      label: '手撕思路',
      targetSec: 90,
      problem: chosenAlgo,
    },
    ...pickedBagus.map((item, idx) => ({
      kind: 'bagu' as const,
      key: item.topic.key,
      label: `追问 ${idx + 1}`,
      targetSec: 60,
      moduleTitle: item.moduleTitle,
      topic: item.topic,
    })),
  ]

  return questions
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function MockInterview({
  activeDate,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onRecordRoundToDaily,
}: MockInterviewProps) {
  const [track, setTrack] = useState<MockTrack>('mixed')
  const [questions, setQuestions] = useState<MockQuestion[]>(() =>
    buildMockSession('mixed', progressMap),
  )
  const [cursor, setCursor] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [showAlgoCode, setShowAlgoCode] = useState(false)
  const [questionSec, setQuestionSec] = useState(0)
  const [results, setResults] = useState<MockResult[]>([])
  const [logged, setLogged] = useState(false)

  const [algoStmt, setAlgoStmt] = useState<ProblemStatement | null>(null)
  const [algoDetail, setAlgoDetail] = useState<SolutionDetail | null>(null)
  const [loadingAlgo, setLoadingAlgo] = useState(false)

  const current = questions[cursor] ?? null
  const isFinished = questions.length > 0 && cursor >= questions.length

  useEffect(() => {
    if (!current || isFinished) return
    const timer = window.setInterval(() => {
      setQuestionSec((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [current, isFinished])

  useEffect(() => {
    if (!current || current.kind !== 'algo') return
    let active = true
    const lc = current.problem.lcNumber
    const cached = getCachedProblemBundle(lc)

    Promise.resolve().then(async () => {
      if (!active) return
      if (cached?.statement && cached?.solution) {
        setAlgoStmt(cached.statement)
        setAlgoDetail(cached.solution)
        setLoadingAlgo(false)
        return
      }
      setLoadingAlgo(true)
      try {
        const [stmt, sol] = await Promise.all([
          loadProblemStatement(lc),
          loadSolutionDetail(lc),
        ])
        if (!active) return
        setAlgoStmt(stmt)
        setAlgoDetail(sol)
      } finally {
        if (active) setLoadingAlgo(false)
      }
    })

    return () => {
      active = false
    }
  }, [current])

  function startNewSession(nextTrack: MockTrack) {
    setTrack(nextTrack)
    setQuestions(buildMockSession(nextTrack, progressMap))
    setCursor(0)
    setRevealed(false)
    setShowAlgoCode(false)
    setQuestionSec(0)
    setResults([])
    setLogged(false)
    setAlgoStmt(null)
    setAlgoDetail(null)
  }

  function handleVerdict(passed: boolean) {
    if (!current) return
    const category: ProgressCategory = current.kind === 'algo' ? 'carl' : 'bagu'
    void onUpdateStatus(current.key, category, passed ? 'done' : 'review')

    const nextResults = [
      ...results,
      { question: current, passed, elapsedSec: questionSec },
    ]
    setResults(nextResults)

    const nextCursor = cursor + 1
    if (nextCursor >= questions.length) {
      playCompleteFeedback()
    } else if (passed) {
      playSlashFeedback(nextResults.filter((r) => r.passed).length)
    } else {
      playStepFeedback()
    }

    setCursor(nextCursor)
    setRevealed(false)
    setShowAlgoCode(false)
    setQuestionSec(0)
  }

  function handleLogSummary() {
    const passedBagus: BaguTopic[] = []
    let passedAlgo: AlgoProblem | undefined
    for (const r of results) {
      if (!r.passed) continue
      if (r.question.kind === 'bagu') passedBagus.push(r.question.topic)
      else passedAlgo = r.question.problem
    }
    onRecordRoundToDaily(passedBagus, passedAlgo)
    setLogged(true)
  }

  const totalElapsed = results.reduce((sum, r) => sum + r.elapsedSec, 0)
  const passedCount = results.filter((r) => r.passed).length
  const failedItems = results.filter((r) => !r.passed)
  const overTarget = current ? questionSec > current.targetSec : false
  const busy = Boolean(current && updatingKey === current.key)

  return (
    <div className="mock-stage view-enter">
      <div className="mock-track-row">
        {(Object.entries(TRACK_LABELS) as [MockTrack, string][]).map(
          ([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pop-pill ${track === id ? 'pop-pill-active' : ''}`}
              onClick={() => startNewSession(id)}
            >
              {label}
            </button>
          ),
        )}
      </div>

      {isFinished ? (
        <article className="pop-card pop-card-center pop-summary-card">
          <h2 className="pop-summary-title">模拟一面完成</h2>

          <div className="pop-summary-grid">
            <div className="pop-stat-box pop-stat-lime">
              <span>通过</span>
              <strong>
                {passedCount}/{results.length}
              </strong>
            </div>
            <div className="pop-stat-box pop-stat-pink">
              <span>卡壳</span>
              <strong>{failedItems.length}</strong>
            </div>
            <div className="pop-stat-box pop-stat-cyan">
              <span>耗时</span>
              <strong>{formatClock(totalElapsed)}</strong>
            </div>
          </div>

          {failedItems.length > 0 && (
            <div className="mock-weak-list">
              {failedItems.map((item) => (
                <div key={item.question.key} className="mock-weak-row">
                  <span>
                    {item.question.kind === 'algo'
                      ? `LC ${item.question.problem.lcNumber}. ${item.question.problem.title}`
                      : item.question.topic.title}
                  </span>
                  <span className="badge badge-dirty">已入待复</span>
                </div>
              ))}
            </div>
          )}

          <div className="pop-summary-actions">
            {passedCount > 0 && (
              <button
                type="button"
                className="pop-cta-lime"
                disabled={logged}
                onClick={handleLogSummary}
              >
                {logged
                  ? `已写入 ${activeDate} ✓`
                  : `记入 ${activeDate} 打卡（${passedCount}）`}
              </button>
            )}
            <button
              type="button"
              className="pop-cta-violet"
              onClick={() => startNewSession(track)}
            >
              再来一局
            </button>
          </div>
        </article>
      ) : (
        current && (
          <>
            <div className="pop-progress">
              <div className="pop-progress-info">
                <span>
                  <strong>{cursor + 1}</strong> / {questions.length} ·{' '}
                  {current.label}
                </span>
                <span
                  className={`mock-timer ${overTarget ? 'mock-timer-over' : ''}`}
                >
                  {formatClock(questionSec)} / {formatClock(current.targetSec)}
                </span>
              </div>
              <div className="pop-progress-bar">
                <div
                  className="pop-progress-fill"
                  style={{
                    width: `${Math.round(((cursor + 1) / questions.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <article
              className={`pop-card mock-card ${
                current.kind === 'algo' ? 'pop-theme-algo' : 'pop-theme-bagu'
              }`}
            >
              <div className="pop-card-top">
                <div className="pop-chip-group">
                  <span
                    className={`pop-chip ${
                      current.kind === 'algo'
                        ? 'pop-chip-lime'
                        : 'pop-chip-yellow'
                    }`}
                  >
                    {current.kind === 'algo'
                      ? `CodeTop #${current.problem.codetopRank ?? ''}`
                      : current.moduleTitle}
                  </span>
                  {current.kind === 'algo' && (
                    <span className="pop-chip pop-chip-dark">
                      {current.problem.difficulty}
                    </span>
                  )}
                </div>
              </div>

              <div className="pop-card-body">
                <h3 className="pop-title">
                  {current.kind === 'algo'
                    ? current.problem.lcNumber === 'offer22'
                      ? current.problem.title
                      : `LC ${current.problem.lcNumber}. ${current.problem.title}`
                    : current.topic.title}
                </h3>

                {current.kind === 'algo' ? (
                  <div className="mock-content-stack">
                    {loadingAlgo ? (
                      <p className="muted">加载题目中...</p>
                    ) : algoStmt ? (
                      <div className="pop-prompt-box mock-stmt-box">
                        <p>
                          <TermText text={algoStmt.description} />
                        </p>
                        {algoStmt.examples[0] && (
                          <p className="mock-stmt-ex">
                            示例：{algoStmt.examples[0].input} →{' '}
                            {algoStmt.examples[0].output}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="pop-prompt-box">
                        <TermText text={current.problem.idea} />
                      </p>
                    )}

                    {revealed && algoDetail && (
                      <div className="pop-explain-panel">
                        <div className="mock-algo-reveal-head">
                          <button
                            type="button"
                            className={`mini-btn ${!showAlgoCode ? 'mini-btn-explain-open' : ''}`}
                            onClick={() => setShowAlgoCode(false)}
                          >
                            核心思路
                          </button>
                          <button
                            type="button"
                            className={`mini-btn ${showAlgoCode ? 'mini-btn-explain-open' : ''}`}
                            onClick={() => setShowAlgoCode(true)}
                          >
                            Java 代码
                          </button>
                        </div>
                        {!showAlgoCode ? (
                          <ul className="pop-bullets">
                            <li>
                              <TermText text={algoDetail.intuition} />
                            </li>
                            {algoDetail.steps.slice(0, 3).map((s, idx) => (
                              <li key={idx}>
                                <TermText text={s} />
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <pre className="code-block">
                            <code>{algoDetail.javaCode}</code>
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mock-content-stack">
                    <p className="pop-prompt-box">
                      <TermText text={current.topic.prompts} />
                    </p>
                    {revealed && (
                      <div className="pop-explain-panel">
                        <ul className="pop-bullets">
                          {current.topic.explanation.map((pt, idx) => (
                            <li key={idx}>
                              <TermText text={pt} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>

            <div className="pop-action-dock">
              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-left"
                onClick={() => handleVerdict(false)}
              >
                <strong>卡壳 · 待复</strong>
              </button>

              <button
                type="button"
                className="pop-dock-btn pop-dock-flip"
                onClick={() => setRevealed((prev) => !prev)}
              >
                <strong>{revealed ? '收起要点' : '核对要点'}</strong>
              </button>

              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-right"
                onClick={() => handleVerdict(true)}
              >
                <strong>讲清了 ✓</strong>
              </button>
            </div>
          </>
        )
      )}
    </div>
  )
}
