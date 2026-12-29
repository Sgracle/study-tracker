import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { JAVA_BAGU_MODULES } from '../data/curriculum'
import type { AlgoProblem, BaguTopic } from '../data/curriculum'
import type {
  ProgressCategory,
  ProgressMap,
  ProgressStatus,
} from '../types/dailyLog'
import {
  getSoundEnabled,
  playCompleteFeedback,
  playSlashFeedback,
  playTickFeedback,
  setSoundEnabled,
} from '../utils/feedback'
import {
  getUpdatedTimestamp,
  isExpiredDone,
  isProgressDue,
} from '../utils/spacedReview'
import { VolumeOffIcon, VolumeOnIcon, ZapIcon } from './Icons'
import { MockInterview } from './MockInterview'
import { TermText } from './TermText'

interface FlashDrillProps {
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

type DrillMode = 'flash' | 'mock'

type BaguPoolMode =
  | 'all'
  | 'java-base'
  | 'juc-jvm'
  | 'db-cache'
  | 'spring-dp'
  | 'mq-dist'
  | 'net-os'
  | 'llm-agent'
  | 'llm-scenarios'
  | 'review-only'

interface BaguDrillCard {
  uid: string
  key: string
  moduleId: string
  moduleTitle: string
  title: string
  source?: string
  prompts: string
  explanation: string[]
  isRequeue?: boolean
  isExpiredReview?: boolean
  topic: BaguTopic
}

const POOL_LABELS: Record<BaguPoolMode, string> = {
  all: '全部八股',
  'java-base': 'Java 基础/集合',
  'juc-jvm': '并发 / JVM',
  'db-cache': 'MySQL / Redis',
  'spring-dp': 'Spring / 设计模式',
  'mq-dist': '消息队列 / 分布式',
  'net-os': '计网 / 操作系统',
  'llm-agent': '大模型 / Agent',
  'llm-scenarios': 'AI 场景追问',
  'review-only': '到期复习',
}

const POOL_MODULE_IDS: Record<Exclude<BaguPoolMode, 'all' | 'review-only'>, string[]> = {
  'java-base': ['java-core'],
  'juc-jvm': ['java-juc', 'jvm'],
  'db-cache': ['mysql', 'redis'],
  'spring-dp': ['spring', 'design-patterns'],
  'mq-dist': ['mq', 'distributed'],
  'net-os': ['network-os'],
  'llm-agent': ['llm-core', 'llm-agent', 'llm-scenarios'],
  'llm-scenarios': ['llm-scenarios'],
}

const ALL_BAGU_CARDS: BaguDrillCard[] = JAVA_BAGU_MODULES.flatMap((mod) =>
  mod.topics.map((topic) => ({
    uid: topic.key,
    key: topic.key,
    moduleId: mod.id,
    moduleTitle: mod.title,
    title: topic.title,
    source: topic.source,
    prompts: topic.prompts,
    explanation: topic.explanation,
    topic,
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

function buildBaguDeck(
  pool: BaguPoolMode,
  roundSize: number,
  unmasteredFirst: boolean,
  progressMap: ProgressMap,
): BaguDrillCard[] {
  const nowMs = Date.now()
  let source: BaguDrillCard[]
  if (pool === 'all') {
    source = ALL_BAGU_CARDS
  } else if (pool === 'review-only') {
    source = ALL_BAGU_CARDS.filter((c) =>
      isProgressDue(progressMap[c.key], 'bagu', nowMs),
    )
      .sort(
        (a, b) =>
          getUpdatedTimestamp(progressMap[a.key]) -
          getUpdatedTimestamp(progressMap[b.key]),
      )
      .map((c) => ({
        ...c,
        isExpiredReview: isExpiredDone(progressMap[c.key], 'bagu', nowMs),
      }))
    return source.slice(0, roundSize)
  } else {
    const allowed = new Set(POOL_MODULE_IDS[pool])
    source = ALL_BAGU_CARDS.filter((c) => allowed.has(c.moduleId))
  }

  if (source.length === 0) return []

  if (!unmasteredFirst) {
    return shuffle(source).slice(0, roundSize)
  }

  const reviewCards = source
    .filter((c) => progressMap[c.key]?.status === 'review')
    .sort(
      (a, b) =>
        getUpdatedTimestamp(progressMap[a.key]) -
        getUpdatedTimestamp(progressMap[b.key]),
    )
  const expiredDoneCards = source
    .filter((c) => isExpiredDone(progressMap[c.key], 'bagu', nowMs))
    .sort(
      (a, b) =>
        getUpdatedTimestamp(progressMap[a.key]) -
        getUpdatedTimestamp(progressMap[b.key]),
    )
    .map((c) => ({ ...c, isExpiredReview: true }))
  const todoCards = shuffle(source.filter((c) => !progressMap[c.key]))
  const freshDoneCards = shuffle(
    source.filter(
      (c) =>
        progressMap[c.key]?.status === 'done' &&
        !isExpiredDone(progressMap[c.key], 'bagu', nowMs),
    ),
  )

  return [
    ...reviewCards,
    ...expiredDoneCards,
    ...todoCards,
    ...freshDoneCards,
  ].slice(0, roundSize)
}

const SWIPE_THRESHOLD = 76

/** Apple Designing Fluid Interfaces momentum projection (exponential decay) */
function projectMomentum(velocityPxPerSec: number, decelRate = 0.992): number {
  return ((velocityPxPerSec / 1000) * decelRate) / (1 - decelRate)
}

export function FlashDrill({
  activeDate,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onRecordRoundToDaily,
}: FlashDrillProps) {
  const [drillMode, setDrillMode] = useState<DrillMode>('flash')
  const [pool, setPool] = useState<BaguPoolMode>('all')
  const [roundSize, setRoundSize] = useState<number>(15)
  const [unmasteredFirst, setUnmasteredFirst] = useState<boolean>(true)
  const [showSettings, setShowSettings] = useState<boolean>(false)
  const [soundOn, setSoundOn] = useState<boolean>(() => getSoundEnabled())

  const [deck, setDeck] = useState<BaguDrillCard[]>(() =>
    buildBaguDeck('all', 15, true, progressMap),
  )
  const [cursor, setCursor] = useState<number>(0)
  const [revealed, setRevealed] = useState<boolean>(false)

  const [dragX, setDragX] = useState<number>(0)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null)

  const gestureRef = useRef<{
    active: boolean
    pointerId: number
    startX: number
    startY: number
    lastX: number
    lastTime: number
    velocityX: number
    axis: 'x' | 'y' | null
    moved: boolean
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    axis: null,
    moved: false,
  })

  const [slashedKeys, setSlashedKeys] = useState<string[]>([])
  const [reviewKeys, setReviewKeys] = useState<string[]>([])
  const [streak, setStreak] = useState<number>(0)
  const [roundLogged, setRoundLogged] = useState<boolean>(false)

  const currentCard = deck[cursor] ?? null
  const nextCard = deck[cursor + 1] ?? null
  const isRoundFinished = deck.length > 0 && cursor >= deck.length

  const startNewRound = useCallback(
    (nextPool: BaguPoolMode, nextSize: number, nextUnmasteredFirst: boolean) => {
      const nextDeck = buildBaguDeck(
        nextPool,
        nextSize,
        nextUnmasteredFirst,
        progressMap,
      )
      setDeck(nextDeck)
      setCursor(0)
      setRevealed(false)
      setDragX(0)
      setIsDragging(false)
      setExitDir(null)
      setSlashedKeys([])
      setReviewKeys([])
      setStreak(0)
      setRoundLogged(false)
    },
    [progressMap],
  )

  const commitVerdict = useCallback(
    async (verdict: 'forgot' | 'slash') => {
      if (!currentCard) return

      if (verdict === 'slash') {
        void onUpdateStatus(currentCard.key, 'bagu', 'done')
        setSlashedKeys((prev) =>
          prev.includes(currentCard.key) ? prev : [...prev, currentCard.key],
        )
        const nextStreak = streak + 1
        setStreak(nextStreak)
        if (cursor + 1 >= deck.length) {
          playCompleteFeedback()
        } else {
          playSlashFeedback(nextStreak)
        }
      } else {
        void onUpdateStatus(currentCard.key, 'bagu', 'review')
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
        }
      }

      setRevealed(false)
      setDragX(0)
      setExitDir(null)
      setCursor((prev) => prev + 1)
    },
    [currentCard, cursor, deck.length, onUpdateStatus, streak],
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
    if (target?.closest('button, a, input')) {
      return
    }
    gestureRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      axis: null,
      moved: false,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    const g = gestureRef.current
    if (!g.active || g.pointerId !== event.pointerId) return

    const now = performance.now()
    const dt = Math.max(1, now - g.lastTime)
    const instantV = ((event.clientX - g.lastX) / dt) * 1000
    // Exponential smoothing avoids pointer jitter spikes
    g.velocityX = g.velocityX * 0.45 + instantV * 0.55
    g.lastX = event.clientX
    g.lastTime = now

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
    const releaseVelocity = g.velocityX

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    g.active = false
    g.axis = null

    if (wasHorizontal) {
      const projected = dragX + projectMomentum(releaseVelocity)
      if (dragX >= SWIPE_THRESHOLD || (dragX > 24 && projected >= SWIPE_THRESHOLD * 1.4)) {
        triggerSwipeExit('right')
      } else if (
        dragX <= -SWIPE_THRESHOLD ||
        (dragX < -24 && projected <= -SWIPE_THRESHOLD * 1.4)
      ) {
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

  function handleLogRound() {
    const baguMap = new Map(ALL_BAGU_CARDS.map((c) => [c.key, c.topic]))
    const slashedBagus: BaguTopic[] = []
    for (const key of slashedKeys) {
      const topic = baguMap.get(key)
      if (topic) slashedBagus.push(topic)
    }
    onRecordRoundToDaily(slashedBagus)
    setRoundLogged(true)
  }

  const totalInDeck = deck.length
  const progressPct =
    totalInDeck > 0 ? Math.min(100, Math.round((cursor / totalInDeck) * 100)) : 0
  const busy = Boolean(exitDir || (currentCard && updatingKey === currentCard.key))

  const rightStampOpacity = Math.min(1, Math.max(0, (dragX - 18) / 85))
  const leftStampOpacity = Math.min(1, Math.max(0, (-dragX - 18) / 85))
  const rotationDeg = dragX * 0.045
  const dragProgress = Math.min(1, Math.abs(dragX) / 140)
  const ghostScale = 0.94 + dragProgress * 0.06
  const ghostLift = (1 - dragProgress) * 4

  // Alternate soft Morandi card tints by module group for calm visual rhythm
  const isSageModule = Boolean(
    currentCard &&
      [
        'java-core',
        'java-juc',
        'jvm',
        'design-patterns',
        'llm-agent',
        'llm-scenarios',
      ].includes(currentCard.moduleId),
  )

  return (
    <section className="pop-stage">
      <header className="pop-hud">
        <div className="pop-hud-left">
          <div className="pop-mode-switch" role="tablist" aria-label="速刷或模拟一面">
            <button
              type="button"
              className={`pop-mode-btn inline-icon-btn ${drillMode === 'flash' ? 'pop-mode-btn-active' : ''}`}
              onClick={() => setDrillMode('flash')}
            >
              <ZapIcon />
              <span>速刷</span>
            </button>
            <button
              type="button"
              className={`pop-mode-btn ${drillMode === 'mock' ? 'pop-mode-btn-active' : ''}`}
              onClick={() => setDrillMode('mock')}
            >
              模拟一面
            </button>
          </div>
          {drillMode === 'flash' && pool !== 'all' && (
            <span className="pop-pool-tag">{POOL_LABELS[pool]}</span>
          )}
          {drillMode === 'flash' && streak >= 2 && (
            <span className="pop-streak-badge">×{streak}</span>
          )}
        </div>

        <div className="pop-hud-right">
          <button
            type="button"
            className="pop-hud-btn inline-icon-btn"
            aria-label={soundOn ? '关闭音效' : '开启音效'}
            onClick={() => {
              const next = !soundOn
              setSoundOn(next)
              setSoundEnabled(next)
              if (next) {
                playTickFeedback()
              }
            }}
          >
            {soundOn ? <VolumeOnIcon /> : <VolumeOffIcon />}
          </button>
          {drillMode === 'flash' && (
            <>
              <button
                type="button"
                className={`pop-hud-btn ${showSettings ? 'pop-hud-btn-active' : ''}`}
                onClick={() => setShowSettings((prev) => !prev)}
              >
                {showSettings ? '收起' : '筛选'}
              </button>
              <button
                type="button"
                className="pop-hud-btn"
                onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
              >
                换一批
              </button>
            </>
          )}
        </div>
      </header>

      {drillMode === 'mock' ? (
        <MockInterview
          activeDate={activeDate}
          progressMap={progressMap}
          updatingKey={updatingKey}
          onUpdateStatus={onUpdateStatus}
          onRecordRoundToDaily={onRecordRoundToDaily}
        />
      ) : (
        <>

      {showSettings && (
        <div className="pop-drawer">
          <div className="pop-pill-row">
            {(Object.entries(POOL_LABELS) as [BaguPoolMode, string][]).map(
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
                  {size} 张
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
                <span>优先抽未斩考点</span>
              </label>
            )}
          </div>
        </div>
      )}

      {totalInDeck > 0 && (
        <div className="pop-progress">
          <div className="pop-progress-info">
            <span>
              <strong>
                {Math.min(cursor + (isRoundFinished ? 0 : 1), totalInDeck)}
              </strong>{' '}
              / {totalInDeck}
            </span>
            <span className="pop-score-strip">
              <em className="pop-score-lime">已斩 {slashedKeys.length}</em>
              <em className="pop-score-pink">重练 {reviewKeys.length}</em>
            </span>
          </div>
          <div className="pop-progress-bar">
            <div
              className={`pop-progress-fill ${
                streak >= 6
                  ? 'pop-progress-hot'
                  : streak >= 3
                    ? 'pop-progress-warm'
                    : ''
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {totalInDeck === 0 ? (
        <article className="pop-card pop-card-center">
          <h3 className="pop-title">暂无待重练考点</h3>
          <button
            type="button"
            className="pop-cta-lime"
            onClick={() => {
              setPool('all')
              startNewRound('all', roundSize, unmasteredFirst)
            }}
          >
            切回全部八股
          </button>
        </article>
      ) : isRoundFinished ? (
        <article className="pop-card pop-card-center pop-summary-card">
          <h2 className="pop-summary-title">本轮完成</h2>

          <div className="pop-summary-grid">
            <div className="pop-stat-box pop-stat-lime">
              <span>已斩</span>
              <strong>{slashedKeys.length}</strong>
            </div>
            <div className="pop-stat-box pop-stat-pink">
              <span>重练</span>
              <strong>{reviewKeys.length}</strong>
            </div>
            <div className="pop-stat-box pop-stat-cyan">
              <span>总计</span>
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
                  ? `已写入 ${activeDate} ✓`
                  : `记入 ${activeDate} 打卡（${slashedKeys.length}）`}
              </button>
            )}
            <button
              type="button"
              className="pop-cta-violet"
              onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
            >
              再来一轮
            </button>
          </div>
        </article>
      ) : (
        currentCard && (
          <>
            <div className="pop-deck-zone">
              {nextCard && (
                <div
                  className="pop-card-ghost"
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(0, ${ghostLift}px, 0) scale(${ghostScale})`,
                    opacity: 0.45 + dragProgress * 0.4,
                  }}
                />
              )}

              <article
                className={`pop-card ${
                  isSageModule ? 'pop-theme-algo' : 'pop-theme-bagu'
                } ${isDragging ? 'pop-card-dragging' : ''}`}
                style={{
                  transform: `translate3d(${dragX}px, 0, 0) rotate(${rotationDeg}deg)`,
                  opacity: exitDir ? 0 : 1,
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerCancel}
              >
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
                        isSageModule ? 'pop-chip-lime' : 'pop-chip-yellow'
                      }`}
                    >
                      {currentCard.moduleTitle}
                    </span>
                    {currentCard.source && (
                      <span className="pop-chip pop-chip-dark">
                        {currentCard.source}
                      </span>
                    )}
                    {currentCard.isRequeue && (
                      <span className="pop-chip pop-chip-pink">重测</span>
                    )}
                    {!currentCard.isRequeue && currentCard.isExpiredReview && (
                      <span className="pop-chip pop-chip-pink">到期复测</span>
                    )}
                  </div>
                </div>

                <div className="pop-card-body">
                  <h3 className="pop-title">
                    <TermText text={currentCard.title} />
                  </h3>

                  {!revealed ? (
                    <div className="pop-front-cue">
                      <p className="pop-prompt-box">
                        <TermText text={currentCard.prompts} />
                      </p>
                    </div>
                  ) : (
                    <div className="pop-back-content">
                      <div className="pop-explain-panel">
                        <ul className="pop-bullets">
                          {currentCard.explanation.map((point, idx) => (
                            <li key={idx}>
                              <TermText text={point} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            </div>

            <div className="pop-action-dock">
              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-left"
                onClick={() => triggerSwipeExit('left')}
              >
                <strong>← 重练</strong>
              </button>

              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-flip"
                onClick={() => setRevealed((prev) => !prev)}
              >
                <strong>{revealed ? '收起' : '翻面'}</strong>
              </button>

              <button
                type="button"
                disabled={busy}
                className="pop-dock-btn pop-dock-right"
                onClick={() => triggerSwipeExit('right')}
              >
                <strong>已斩 →</strong>
              </button>
            </div>
          </>
        )
      )}
        </>
      )}
    </section>
  )
}
