import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { JAVA_BAGU_MODULES } from '../data/curriculum'
import type { BaguTopic } from '../data/curriculum'
import type {
  ProgressCategory,
  ProgressMap,
  ProgressStatus,
} from '../types/dailyLog'

interface FlashDrillProps {
  activeDate: string
  progressMap: ProgressMap
  updatingKey: string | null
  onUpdateStatus: (
    itemKey: string,
    category: ProgressCategory,
    nextStatus: ProgressStatus | null,
  ) => Promise<void>
  onRecordRoundToDaily: (slashedBagus: BaguTopic[]) => void
}

type BaguPoolMode =
  | 'all'
  | 'java-base'
  | 'juc-jvm'
  | 'db-cache'
  | 'spring-dp'
  | 'mq-dist'
  | 'net-os'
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
  'review-only': '错题待重练',
}

const POOL_MODULE_IDS: Record<Exclude<BaguPoolMode, 'all' | 'review-only'>, string[]> = {
  'java-base': ['java-core'],
  'juc-jvm': ['java-juc', 'jvm'],
  'db-cache': ['mysql', 'redis'],
  'spring-dp': ['spring', 'design-patterns'],
  'mq-dist': ['mq', 'distributed'],
  'net-os': ['network-os'],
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
  let source: BaguDrillCard[]
  if (pool === 'all') {
    source = ALL_BAGU_CARDS
  } else if (pool === 'review-only') {
    source = ALL_BAGU_CARDS.filter((c) => progressMap[c.key] === 'review')
  } else {
    const allowed = new Set(POOL_MODULE_IDS[pool])
    source = ALL_BAGU_CARDS.filter((c) => allowed.has(c.moduleId))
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

const SWIPE_THRESHOLD = 76

export function FlashDrill({
  activeDate,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onRecordRoundToDaily,
}: FlashDrillProps) {
  const [pool, setPool] = useState<BaguPoolMode>('all')
  const [roundSize, setRoundSize] = useState<number>(15)
  const [unmasteredFirst, setUnmasteredFirst] = useState<boolean>(true)
  const [showSettings, setShowSettings] = useState<boolean>(false)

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

  const [slashedKeys, setSlashedKeys] = useState<string[]>([])
  const [reviewKeys, setReviewKeys] = useState<string[]>([])
  const [requeuedCount, setRequeuedCount] = useState<number>(0)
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
        void onUpdateStatus(currentCard.key, 'bagu', 'done')
        setSlashedKeys((prev) =>
          prev.includes(currentCard.key) ? prev : [...prev, currentCard.key],
        )
        setStreak((prev) => prev + 1)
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
          setRequeuedCount((prev) => prev + 1)
        }
      }

      setRevealed(false)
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

  // Alternate soft Morandi card tints by module group for calm visual rhythm
  const isSageModule = Boolean(
    currentCard &&
      ['java-core', 'java-juc', 'jvm', 'design-patterns'].includes(
        currentCard.moduleId,
      ),
  )

  return (
    <section className="pop-stage">
      <header className="pop-hud">
        <div className="pop-hud-left">
          <span className="pop-brand">⚡ 八股速刷</span>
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
            {showSettings ? '收起筛选' : '选专题 / 题量'}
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
              第{' '}
              <strong>
                {Math.min(cursor + (isRoundFinished ? 0 : 1), totalInDeck)}
              </strong>{' '}
              / {totalInDeck} 张（纯八股 · 共收录 {ALL_BAGU_CARDS.length} 个考点）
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
          <span className="pop-chip pop-chip-yellow">当前分组为空</span>
          <h3 className="pop-title">暂无待重练的八股错题</h3>
          <p className="pop-subtext">
            切换回「全部八股」或任意专项模块即可继续通勤速刷。
          </p>
          <button
            type="button"
            className="pop-cta-lime"
            onClick={() => {
              setPool('all')
              startNewRound('all', roundSize, unmasteredFirst)
            }}
          >
            切回全部八股开刷
          </button>
        </article>
      ) : isRoundFinished ? (
        <article className="pop-card pop-card-center pop-summary-card">
          <span className="pop-chip pop-chip-lime">本轮达成</span>
          <h2 className="pop-summary-title">本轮八股速刷完成</h2>
          <p className="pop-subtext">
            掌握状态已实时同步云端（本轮薄弱点回炉重测 {requeuedCount} 次）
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
              <span>本轮卡数</span>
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
                  : `把本轮已斩 ${slashedKeys.length} 个八股考点记入 ${activeDate} 打卡`}
              </button>
            )}
            <button
              type="button"
              className="pop-cta-violet"
              onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
            >
              再来一轮（{roundSize} 张）
            </button>
          </div>
        </article>
      ) : (
        currentCard && (
          <>
            <div className="pop-deck-zone">
              {nextCard && (
                <div className="pop-card-ghost" aria-hidden="true">
                  <span className="pop-ghost-label">下一张：{nextCard.title}</span>
                </div>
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
                      <span className="pop-chip pop-chip-pink">回炉重测</span>
                    )}
                  </div>
                </div>

                <div className="pop-card-body">
                  <h3 className="pop-title">{currentCard.title}</h3>

                  {!revealed ? (
                    <div className="pop-front-cue">
                      <p className="pop-prompt-box">
                        <strong>高频追问：</strong>
                        {currentCard.prompts}
                      </p>
                      <div className="pop-tap-hint">
                        <span>单击卡片任意处查看精讲要点</span>
                        <span>← 左滑重练 · 右滑已斩 →</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pop-back-content">
                      <div className="pop-explain-panel">
                        <span className="pop-section-tag">核心原理精讲</span>
                        <ul className="pop-bullets">
                          {currentCard.explanation.map((point, idx) => (
                            <li key={idx}>{point}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="pop-flip-back-hint">
                        再次单击收起 · 左滑重练 / 右滑已斩
                      </p>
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
                <span>左滑 · 3张后再见</span>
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
