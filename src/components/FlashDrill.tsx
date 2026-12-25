import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import {
  ALL_CODETOP_PROBLEMS,
  CODETOP_GROUPS,
  JAVA_BAGU_MODULES,
} from '../data/curriculum'
import type { AlgoProblem, BaguTopic } from '../data/curriculum'
import { loadProblemAnimation } from '../data/animations'
import type { ProblemAnimation } from '../data/animations'
import { loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
import type {
  ProgressCategory,
  ProgressMap,
  ProgressStatus,
} from '../types/dailyLog'
import { AlgoVisualizer } from './AlgoVisualizer'

interface FlashDrillProps {
  activeDate: string
  progressMap: ProgressMap
  updatingKey: string | null
  onUpdateStatus: (
    itemKey: string,
    category: ProgressCategory,
    nextStatus: ProgressStatus | null,
  ) => Promise<void>
  onRecordRoundToDaily: (slashedAlgos: AlgoProblem[], slashedBagus: BaguTopic[]) => void
}

type PoolMode = 'mixed' | 'codetop-hot' | 'codetop-all' | 'bagu-all' | 'review-only'

interface DrillCard {
  uid: string
  kind: 'algo' | 'bagu'
  key: string
  category: ProgressCategory
  title: string
  groupTitle: string
  badgePrimary: string
  badgeSecondary?: string
  isRequeue?: boolean
  algo?: AlgoProblem
  bagu?: BaguTopic
}

const POOL_LABELS: Record<PoolMode, string> = {
  mixed: '全部混合',
  'codetop-hot': 'CodeTop 极高频',
  'codetop-all': 'CodeTop 全部',
  'bagu-all': 'Java 八股',
  'review-only': '错题重练',
}

const GROUP_BY_ALGO_KEY: Record<string, string> = {}
for (const group of CODETOP_GROUPS) {
  for (const problem of group.problems) {
    GROUP_BY_ALGO_KEY[problem.key] = group.title
  }
}

const ALL_ALGO_CARDS: DrillCard[] = ALL_CODETOP_PROBLEMS.map((problem) => ({
  uid: problem.key,
  kind: 'algo',
  key: problem.key,
  category: 'carl',
  title: `LC ${problem.lcNumber}. ${problem.title}`,
  groupTitle: GROUP_BY_ALGO_KEY[problem.key] ?? 'CodeTop 高频',
  badgePrimary:
    problem.frequency === '极高频' ? 'CodeTop · 极高频' : 'CodeTop · 高频',
  badgeSecondary: problem.difficulty,
  algo: problem,
}))

const ALL_BAGU_CARDS: DrillCard[] = JAVA_BAGU_MODULES.flatMap((mod) =>
  mod.topics.map((topic) => ({
    uid: topic.key,
    kind: 'bagu',
    key: topic.key,
    category: 'bagu',
    title: topic.title,
    groupTitle: mod.title,
    badgePrimary: `Java 八股 · ${mod.title}`,
    bagu: topic,
  })),
)

function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildRoundDeck(
  pool: PoolMode,
  roundSize: number,
  unmasteredFirst: boolean,
  progressMap: ProgressMap,
): DrillCard[] {
  let source: DrillCard[]
  switch (pool) {
    case 'codetop-hot':
      source = ALL_ALGO_CARDS.filter((c) => c.algo?.frequency === '极高频')
      break
    case 'codetop-all':
      source = ALL_ALGO_CARDS
      break
    case 'bagu-all':
      source = ALL_BAGU_CARDS
      break
    case 'review-only':
      source = [...ALL_ALGO_CARDS, ...ALL_BAGU_CARDS].filter(
        (c) => progressMap[c.key] === 'review',
      )
      break
    case 'mixed':
    default:
      source = [...ALL_ALGO_CARDS, ...ALL_BAGU_CARDS]
      break
  }

  if (source.length === 0) return []

  if (!unmasteredFirst || pool === 'review-only') {
    return shuffle(source).slice(0, roundSize)
  }

  const reviewCards = shuffle(source.filter((c) => progressMap[c.key] === 'review'))
  const todoCards = shuffle(source.filter((c) => !progressMap[c.key]))
  const doneCards = shuffle(source.filter((c) => progressMap[c.key] === 'done'))

  return [...reviewCards, ...todoCards, ...doneCards].slice(0, roundSize)
}

const SWIPE_THRESHOLD = 78

export function FlashDrill({
  activeDate,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onRecordRoundToDaily,
}: FlashDrillProps) {
  const [pool, setPool] = useState<PoolMode>('mixed')
  const [roundSize, setRoundSize] = useState<number>(15)
  const [unmasteredFirst, setUnmasteredFirst] = useState<boolean>(true)
  const [showSettings, setShowSettings] = useState<boolean>(false)

  const [deck, setDeck] = useState<DrillCard[]>(() =>
    buildRoundDeck('mixed', 15, true, progressMap),
  )
  const [cursor, setCursor] = useState<number>(0)
  const [revealed, setRevealed] = useState<boolean>(false)
  const [showJavaCode, setShowJavaCode] = useState<boolean>(false)
  const [showAnim, setShowAnim] = useState<boolean>(true)
  const [solutionCache, setSolutionCache] = useState<Record<string, SolutionDetail>>({})
  const [animCache, setAnimCache] = useState<Record<string, ProblemAnimation>>({})
  const [copiedCode, setCopiedCode] = useState<boolean>(false)

  // Swipe physics state
  const [dragX, setDragX] = useState<number>(0)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null)

  const gestureRef = useRef<{
    active: boolean
    pointerId: number
    startX: number
    startY: number
    axis: 'x' | 'y' | null
    moved: boolean
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    axis: null,
    moved: false,
  })

  // Session counters
  const [slashedKeys, setSlashedKeys] = useState<string[]>([])
  const [reviewKeys, setReviewKeys] = useState<string[]>([])
  const [requeuedCount, setRequeuedCount] = useState<number>(0)
  const [streak, setStreak] = useState<number>(0)
  const [roundLogged, setRoundLogged] = useState<boolean>(false)

  const currentCard = deck[cursor] ?? null
  const nextCard = deck[cursor + 1] ?? null
  const isRoundFinished = deck.length > 0 && cursor >= deck.length

  // Preload solutions & animations for current and next algorithm card so flipping is instant
  useEffect(() => {
    const lcNumbers = [currentCard?.algo?.lcNumber, nextCard?.algo?.lcNumber].filter(
      (num): num is string => Boolean(num),
    )
    if (lcNumbers.length === 0) return

    let active = true
    for (const lcNum of lcNumbers) {
      if (!solutionCache[lcNum]) {
        void loadSolutionDetail(lcNum).then((detail) => {
          if (!active || !detail) return
          setSolutionCache((prev) => ({ ...prev, [lcNum]: detail }))
        })
      }
      if (!animCache[lcNum]) {
        void loadProblemAnimation(lcNum).then((anim) => {
          if (!active || !anim) return
          setAnimCache((prev) => ({ ...prev, [lcNum]: anim }))
        })
      }
    }
    return () => {
      active = false
    }
  }, [animCache, currentCard, nextCard, solutionCache])

  const startNewRound = useCallback(
    (nextPool: PoolMode, nextSize: number, nextUnmasteredFirst: boolean) => {
      const nextDeck = buildRoundDeck(
        nextPool,
        nextSize,
        nextUnmasteredFirst,
        progressMap,
      )
      setDeck(nextDeck)
      setCursor(0)
      setRevealed(false)
      setShowJavaCode(false)
      setDragX(0)
      setIsDragging(false)
      setExitDir(null)
      setSlashedKeys([])
      setReviewKeys([])
      setRequeuedCount(0)
      setStreak(0)
      setRoundLogged(false)
    },
    [progressMap],
  )

  const commitVerdict = useCallback(
    async (verdict: 'forgot' | 'slash') => {
      if (!currentCard) return

      if (verdict === 'slash') {
        void onUpdateStatus(currentCard.key, currentCard.category, 'done')
        setSlashedKeys((prev) =>
          prev.includes(currentCard.key) ? prev : [...prev, currentCard.key],
        )
        setStreak((prev) => prev + 1)
      } else {
        void onUpdateStatus(currentCard.key, currentCard.category, 'review')
        setReviewKeys((prev) =>
          prev.includes(currentCard.key) ? prev : [...prev, currentCard.key],
        )
        setStreak(0)

        if (!currentCard.isRequeue) {
          setDeck((prev) => {
            const insertAt = Math.min(prev.length, cursor + 4)
            const copy = [...prev]
            copy.splice(insertAt, 0, {
              ...currentCard,
              uid: `${currentCard.key}-retry-${Date.now()}`,
              isRequeue: true,
            })
            return copy
          })
          setRequeuedCount((prev) => prev + 1)
        }
      }

      setRevealed(false)
      setShowJavaCode(false)
      setCopiedCode(false)
      setDragX(0)
      setExitDir(null)
      setCursor((prev) => prev + 1)
    },
    [currentCard, cursor, onUpdateStatus],
  )

  const triggerSwipeExit = useCallback(
    (dir: 'left' | 'right') => {
      if (!currentCard || exitDir) return
      setExitDir(dir)
      setIsDragging(false)
      setDragX(dir === 'right' ? 460 : -460)
      window.setTimeout(() => {
        void commitVerdict(dir === 'right' ? 'slash' : 'forgot')
      }, 190)
    },
    [commitVerdict, currentCard, exitDir],
  )

  // Desktop keyboard shortcuts (Space flip, Left/1 forgot, Right/3 slash)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return
      }
      if (!currentCard || isRoundFinished || exitDir) return

      if (event.code === 'Space') {
        event.preventDefault()
        setRevealed((prev) => !prev)
      } else if (event.key === 'ArrowLeft' || event.key === '1') {
        event.preventDefault()
        triggerSwipeExit('left')
      } else if (event.key === 'ArrowRight' || event.key === '3') {
        event.preventDefault()
        triggerSwipeExit('right')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [currentCard, exitDir, isRoundFinished, triggerSwipeExit])

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (exitDir || !currentCard) return
    const target = event.target as HTMLElement | null
    // Ignore gestures starting on interactive controls, scrollable code blocks, or visualizers
    if (target?.closest('button, a, pre, code, input, .viz-shell')) {
      return
    }
    gestureRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
      moved: false,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    const g = gestureRef.current
    if (!g.active || g.pointerId !== event.pointerId) return

    const dx = event.clientX - g.startX
    const dy = event.clientY - g.startY

    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      g.moved = true
    }

    if (g.axis === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      if (Math.abs(dx) > Math.abs(dy) * 1.2) {
        g.axis = 'x'
        setIsDragging(true)
        event.currentTarget.setPointerCapture(event.pointerId)
      } else {
        g.axis = 'y'
        return
      }
    }

    if (g.axis === 'x') {
      setDragX(dx)
    }
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLElement>) {
    const g = gestureRef.current
    if (!g.active || g.pointerId !== event.pointerId) return

    const wasHorizontal = g.axis === 'x'
    const wasTap = !g.moved && g.axis === null

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    g.active = false
    g.axis = null

    if (wasHorizontal) {
      if (dragX >= SWIPE_THRESHOLD) {
        triggerSwipeExit('right')
      } else if (dragX <= -SWIPE_THRESHOLD) {
        triggerSwipeExit('left')
      } else {
        setIsDragging(false)
        setDragX(0)
      }
      return
    }

    if (wasTap) {
      setRevealed((prev) => !prev)
    }
  }

  function handlePointerCancel() {
    gestureRef.current.active = false
    gestureRef.current.axis = null
    setIsDragging(false)
    setDragX(0)
  }

  async function handleCopyJava(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(true)
      window.setTimeout(() => setCopiedCode(false), 1500)
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleLogRound() {
    const algoMap = new Map(ALL_ALGO_CARDS.map((c) => [c.key, c.algo!]))
    const baguMap = new Map(ALL_BAGU_CARDS.map((c) => [c.key, c.bagu!]))

    const slashedAlgos: AlgoProblem[] = []
    const slashedBagus: BaguTopic[] = []

    for (const key of slashedKeys) {
      const algo = algoMap.get(key)
      if (algo) slashedAlgos.push(algo)
      const bagu = baguMap.get(key)
      if (bagu) slashedBagus.push(bagu)
    }

    onRecordRoundToDaily(slashedAlgos, slashedBagus)
    setRoundLogged(true)
  }

  const totalInDeck = deck.length
  const progressPct =
    totalInDeck > 0 ? Math.min(100, Math.round((cursor / totalInDeck) * 100)) : 0
  const activeSolution = currentCard?.algo
    ? solutionCache[currentCard.algo.lcNumber]
    : undefined
  const activeAnimation = currentCard?.algo
    ? animCache[currentCard.algo.lcNumber]
    : undefined
  const busy = Boolean(exitDir || (currentCard && updatingKey === currentCard.key))

  const rightStampOpacity = Math.min(1, Math.max(0, (dragX - 18) / 85))
  const leftStampOpacity = Math.min(1, Math.max(0, (-dragX - 18) / 85))
  const rotationDeg = dragX * 0.045

  return (
    <section className="pop-stage">
      {/* Slim high-contrast commute top bar */}
      <header className="pop-hud">
        <div className="pop-hud-left">
          <span className="pop-brand">⚡ 速刷模式</span>
          <span className="pop-pool-tag">{POOL_LABELS[pool]}</span>
          {streak >= 2 && (
            <span className="pop-streak-badge">连斩 ×{streak}</span>
          )}
        </div>

        <div className="pop-hud-right">
          <button
            type="button"
            className={`pop-hud-btn ${showSettings ? 'pop-hud-btn-active' : ''}`}
            onClick={() => setShowSettings((prev) => !prev)}
          >
            {showSettings ? '收起题库' : '切题库 / 题量'}
          </button>
          <button
            type="button"
            className="pop-hud-btn"
            onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
          >
            换一批
          </button>
        </div>
      </header>

      {/* Collapsible pool & round-size drawer */}
      {showSettings && (
        <div className="pop-drawer">
          <div className="pop-pill-row">
            {(Object.entries(POOL_LABELS) as [PoolMode, string][]).map(
              ([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`pop-pill ${pool === val ? 'pop-pill-active' : ''}`}
                  onClick={() => {
                    setPool(val)
                    startNewRound(val, roundSize, unmasteredFirst)
                  }}
                >
                  {label}
                </button>
              ),
            )}
          </div>

          <div className="pop-drawer-bottom">
            <div className="pop-size-group">
              {[10, 15, 20].map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`pop-size-btn ${roundSize === size ? 'pop-size-active' : ''}`}
                  onClick={() => {
                    setRoundSize(size)
                    startNewRound(pool, size, unmasteredFirst)
                  }}
                >
                  {size} 题
                </button>
              ))}
            </div>

            {pool !== 'review-only' && (
              <label className="pop-check">
                <input
                  type="checkbox"
                  checked={unmasteredFirst}
                  onChange={(event) => {
                    const checked = event.target.checked
                    setUnmasteredFirst(checked)
                    startNewRound(pool, roundSize, checked)
                  }}
                />
                <span>优先抽未斩题</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* High-visibility progress ribbon */}
      {totalInDeck > 0 && (
        <div className="pop-progress">
          <div className="pop-progress-info">
            <span>
              第{' '}
              <strong>
                {Math.min(cursor + (isRoundFinished ? 0 : 1), totalInDeck)}
              </strong>{' '}
              / {totalInDeck} 张
            </span>
            <span className="pop-score-strip">
              <em className="pop-score-lime">已斩 {slashedKeys.length}</em>
              <em className="pop-score-pink">重练 {reviewKeys.length}</em>
            </span>
          </div>
          <div className="pop-progress-bar">
            <div
              className="pop-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {totalInDeck === 0 ? (
        <article className="pop-card pop-card-center">
          <span className="pop-chip pop-chip-yellow">题库已清空</span>
          <h3 className="pop-title">当前筛选范围内暂无可刷题目</h3>
          <p className="pop-subtext">
            {pool === 'review-only'
              ? '目前没有待重练的错题，切换回「全部混合」或「CodeTop 极高频」继续刷题。'
              : '点击下方按钮重新抽取一轮。'}
          </p>
          <button
            type="button"
            className="pop-cta-lime"
            onClick={() => {
              setPool('mixed')
              startNewRound('mixed', roundSize, unmasteredFirst)
            }}
          >
            切回全部混合开刷
          </button>
        </article>
      ) : isRoundFinished ? (
        <article className="pop-card pop-card-center pop-summary-card">
          <span className="pop-chip pop-chip-lime">本轮达成</span>
          <h2 className="pop-summary-title">通勤速刷完成！</h2>
          <p className="pop-subtext">
            所有状态已实时同步云端（本轮错题回炉重测 {requeuedCount} 次）
          </p>

          <div className="pop-summary-grid">
            <div className="pop-stat-box pop-stat-lime">
              <span>已斩</span>
              <strong>{slashedKeys.length}</strong>
            </div>
            <div className="pop-stat-box pop-stat-pink">
              <span>待重练</span>
              <strong>{reviewKeys.length}</strong>
            </div>
            <div className="pop-stat-box pop-stat-cyan">
              <span>总刷卡</span>
              <strong>{totalInDeck}</strong>
            </div>
          </div>

          <div className="pop-summary-actions">
            {slashedKeys.length > 0 && (
              <button
                type="button"
                className="pop-cta-lime"
                disabled={roundLogged}
                onClick={handleLogRound}
              >
                {roundLogged
                  ? `已写入 ${activeDate} 打卡草稿 ✓`
                  : `把本轮已斩 ${slashedKeys.length} 项记入 ${activeDate} 打卡`}
              </button>
            )}
            <button
              type="button"
              className="pop-cta-violet"
              onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
            >
              再来一轮（{roundSize} 题）
            </button>
          </div>
        </article>
      ) : (
        currentCard && (
          <>
            {/* Swipeable Neo-Brutalist Card Deck */}
            <div className="pop-deck-zone">
              {nextCard && (
                <div
                  className={`pop-card-ghost ${
                    nextCard.kind === 'algo' ? 'pop-theme-algo' : 'pop-theme-bagu'
                  }`}
                  aria-hidden="true"
                >
                  <span className="pop-ghost-label">下一张：{nextCard.title}</span>
                </div>
              )}

              <article
                className={`pop-card ${
                  currentCard.kind === 'algo' ? 'pop-theme-algo' : 'pop-theme-bagu'
                } ${isDragging ? 'pop-card-dragging' : ''} ${
                  revealed ? 'pop-card-flipped' : ''
                }`}
                style={{
                  transform: `translate3d(${dragX}px, 0, 0) rotate(${rotationDeg}deg)`,
                  opacity: exitDir ? 0 : 1,
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerCancel}
              >
                {/* Live swipe direction stamps */}
                {rightStampOpacity > 0.02 && (
                  <div
                    className="pop-stamp pop-stamp-right"
                    style={{ opacity: rightStampOpacity }}
                    aria-hidden="true"
                  >
                    已斩 ✓
                  </div>
                )}
                {leftStampOpacity > 0.02 && (
                  <div
                    className="pop-stamp pop-stamp-left"
                    style={{ opacity: leftStampOpacity }}
                    aria-hidden="true"
                  >
                    重练 ↻
                  </div>
                )}

                <div className="pop-card-top">
                  <div className="pop-chip-group">
                    <span
                      className={`pop-chip ${
                        currentCard.kind === 'algo'
                          ? 'pop-chip-lime'
                          : 'pop-chip-yellow'
                      }`}
                    >
                      {currentCard.badgePrimary}
                    </span>
                    {currentCard.badgeSecondary && (
                      <span className="pop-chip pop-chip-dark">
                        {currentCard.badgeSecondary}
                      </span>
                    )}
                    {currentCard.isRequeue && (
                      <span className="pop-chip pop-chip-pink">回炉重测</span>
                    )}
                  </div>

                  {currentCard.algo && (
                    <a
                      href={`https://leetcode.cn/problems/${currentCard.algo.slug}/`}
                      target="_blank"
                      rel="noreferrer"
                      className="pop-ext-link"
                    >
                      力扣 ↗
                    </a>
                  )}
                </div>

                <div className="pop-card-body">
                  <h3 className="pop-title">{currentCard.title}</h3>

                  {!revealed ? (
                    <div className="pop-front-cue">
                      {currentCard.kind === 'bagu' && currentCard.bagu ? (
                        <p className="pop-prompt-box">
                          <strong>高频追问：</strong>
                          {currentCard.bagu.prompts}
                        </p>
                      ) : (
                        <p className="pop-prompt-box">
                          先在脑中过一遍：核心数据结构 / 循环不变量 / 时空复杂度与易错边界。
                        </p>
                      )}
                      <div className="pop-tap-hint">
                        <span>👆 单击卡片任意处翻看答案</span>
                        <span>👈 左滑重练 · 右滑已斩 👉</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pop-back-content">
                      {currentCard.kind === 'bagu' && currentCard.bagu ? (
                        <div className="pop-explain-panel">
                          <span className="pop-section-tag">核心原理精讲</span>
                          <ul className="pop-bullets">
                            {currentCard.bagu.explanation.map((point, idx) => (
                              <li key={idx}>{point}</li>
                            ))}
                          </ul>
                        </div>
                      ) : currentCard.algo ? (
                        <div className="pop-explain-panel">
                          {activeAnimation && (
                            <div className="pop-anim-section">
                              <div className="pop-code-controls">
                                <button
                                  type="button"
                                  className="pop-code-btn"
                                  onClick={() => setShowAnim((prev) => !prev)}
                                >
                                  {showAnim ? '收起原理动图' : '展开原理动图'}
                                </button>
                              </div>
                              {showAnim && (
                                <AlgoVisualizer
                                  key={currentCard.uid}
                                  animation={activeAnimation}
                                  variant="pop"
                                />
                              )}
                            </div>
                          )}

                          <span className="pop-section-tag">一、核心直觉</span>
                          <p className="pop-explain-p">
                            {activeSolution
                              ? activeSolution.intuition
                              : currentCard.algo.idea}
                          </p>

                          {activeSolution && (
                            <>
                              <span className="pop-section-tag">二、分步拆解</span>
                              <ol className="pop-steps">
                                {activeSolution.steps.map((step, idx) => (
                                  <li key={idx}>{step}</li>
                                ))}
                              </ol>

                              <span className="pop-section-tag">三、高频易错点</span>
                              <ul className="pop-bullets">
                                {activeSolution.pitfalls.map((pitfall, idx) => (
                                  <li key={idx}>{pitfall}</li>
                                ))}
                              </ul>
                            </>
                          )}

                          <p className="pop-complexity">
                            复杂度：{currentCard.algo.complexity}
                          </p>

                          {activeSolution && (
                            <div className="pop-code-controls">
                              <button
                                type="button"
                                className="pop-code-btn"
                                onClick={() => setShowJavaCode((prev) => !prev)}
                              >
                                {showJavaCode
                                  ? '收起 Java 逐行代码'
                                  : '查看 Java 逐行注释答案'}
                              </button>
                              {showJavaCode && (
                                <button
                                  type="button"
                                  className="pop-code-btn pop-code-btn-copy"
                                  onClick={() =>
                                    void handleCopyJava(activeSolution.javaCode)
                                  }
                                >
                                  {copiedCode ? '已复制 ✓' : '复制代码'}
                                </button>
                              )}
                            </div>
                          )}

                          {showJavaCode && activeSolution && (
                            <pre className="code-block pop-code-block">
                              <code>{activeSolution.javaCode}</code>
                            </pre>
                          )}
                        </div>
                      ) : null}

                      <p className="pop-flip-back-hint">
                        再次单击空白处收起 · 左滑重练 / 右滑已斩
                      </p>
                    </div>
                  )}
                </div>
              </article>
            </div>

            {/* One-thumb tactile control bar */}
            <div className="pop-action-dock">
              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-left"
                onClick={() => triggerSwipeExit('left')}
              >
                <strong>← 重练</strong>
                <span>左滑 · 3题后再见</span>
              </button>

              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-flip"
                onClick={() => setRevealed((prev) => !prev)}
              >
                <strong>{revealed ? '收起' : '翻面'}</strong>
                <span>单击卡片</span>
              </button>

              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-right"
                onClick={() => triggerSwipeExit('right')}
              >
                <strong>已斩 →</strong>
                <span>右滑 · 标记掌握</span>
              </button>
            </div>

            <p className="pop-kbd-hint">
              键盘快捷键：Space 翻面 · ← 重练 · → 已斩
            </p>
          </>
        )
      )}
    </section>
  )
}
