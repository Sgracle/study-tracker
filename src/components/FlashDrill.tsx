import { useCallback, useEffect, useState } from 'react'
import {
  ALL_CODETOP_PROBLEMS,
  CODETOP_GROUPS,
  JAVA_BAGU_MODULES,
} from '../data/curriculum'
import type { AlgoProblem, BaguTopic } from '../data/curriculum'
import { loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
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

  const [deck, setDeck] = useState<DrillCard[]>(() =>
    buildRoundDeck('mixed', 15, true, progressMap),
  )
  const [cursor, setCursor] = useState<number>(0)
  const [revealed, setRevealed] = useState<boolean>(false)
  const [showJavaCode, setShowJavaCode] = useState<boolean>(false)
  const [solutionCache, setSolutionCache] = useState<Record<string, SolutionDetail>>({})
  const [copiedCode, setCopiedCode] = useState<boolean>(false)

  // Session metrics
  const [slashedKeys, setSlashedKeys] = useState<string[]>([])
  const [reviewKeys, setReviewKeys] = useState<string[]>([])
  const [requeuedCount, setRequeuedCount] = useState<number>(0)
  const [streak, setStreak] = useState<number>(0)
  const [roundLogged, setRoundLogged] = useState<boolean>(false)

  const currentCard = deck[cursor] ?? null
  const isRoundFinished = deck.length > 0 && cursor >= deck.length

  // Preload detailed solution for the current algorithm card in the background
  useEffect(() => {
    const lcNumber = currentCard?.algo?.lcNumber
    if (!lcNumber || solutionCache[lcNumber]) return

    let active = true
    void loadSolutionDetail(lcNumber).then((detail) => {
      if (!active || !detail) return
      setSolutionCache((prev) => ({ ...prev, [lcNumber]: detail }))
    })
    return () => {
      active = false
    }
  }, [currentCard, solutionCache])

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
      setSlashedKeys([])
      setReviewKeys([])
      setRequeuedCount(0)
      setStreak(0)
      setRoundLogged(false)
    },
    [progressMap],
  )

  const handleVerdict = useCallback(
    async (verdict: 'forgot' | 'fuzzy' | 'slash') => {
      if (!currentCard) return

      if (verdict === 'slash') {
        await onUpdateStatus(currentCard.key, currentCard.category, 'done')
        setSlashedKeys((prev) =>
          prev.includes(currentCard.key) ? prev : [...prev, currentCard.key],
        )
        setStreak((prev) => prev + 1)
      } else {
        await onUpdateStatus(currentCard.key, currentCard.category, 'review')
        setReviewKeys((prev) =>
          prev.includes(currentCard.key) ? prev : [...prev, currentCard.key],
        )
        setStreak(0)

        if (verdict === 'forgot' && !currentCard.isRequeue) {
          // Re-insert 3 cards later for short-term reinforcement (once per card)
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
      setCursor((prev) => prev + 1)
    },
    [currentCard, cursor, onUpdateStatus],
  )

  // Desktop keyboard shortcuts (Space to flip, 1/2/3 to grade)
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
      if (!currentCard || isRoundFinished) return

      if (event.code === 'Space') {
        event.preventDefault()
        setRevealed((prev) => !prev)
      } else if (revealed && event.key === '1') {
        void handleVerdict('forgot')
      } else if (revealed && event.key === '2') {
        void handleVerdict('fuzzy')
      } else if (revealed && event.key === '3') {
        void handleVerdict('slash')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [currentCard, handleVerdict, isRoundFinished, revealed])

  function handleSkip() {
    setRevealed(false)
    setShowJavaCode(false)
    setCursor((prev) => prev + 1)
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
  const busy = Boolean(currentCard && updatingKey === currentCard.key)

  return (
    <section className="drill-shell">
      <div className="card drill-toolbar">
        <div className="drill-toolbar-top">
          <div>
            <h2>速刷卡片模式</h2>
            <p className="muted">
              像背单词一样逐题速刷：先回忆思路 → 翻牌校验 → 标「斩 / 巩固 / 重测」自动切下一题。
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-compact"
            onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
          >
            重新抽题
          </button>
        </div>

        <div className="chapter-pills" role="tablist" aria-label="速刷题库选择">
          {(
            [
              ['mixed', '全部混合'],
              ['codetop-hot', 'CodeTop 极高频'],
              ['codetop-all', 'CodeTop 全部'],
              ['bagu-all', 'Java 八股'],
              ['review-only', '错题 / 待巩固'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`pill ${pool === val ? 'pill-active' : ''}`}
              onClick={() => {
                setPool(val)
                startNewRound(val, roundSize, unmasteredFirst)
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="drill-config-row">
          <div className="segmented" aria-label="每轮题量">
            {[10, 15, 20].map((size) => (
              <button
                key={size}
                type="button"
                className={`seg-btn ${roundSize === size ? 'seg-btn-active' : ''}`}
                onClick={() => {
                  setRoundSize(size)
                  startNewRound(pool, size, unmasteredFirst)
                }}
              >
                每轮 {size} 题
              </button>
            ))}
          </div>

          {pool !== 'review-only' && (
            <label className="drill-toggle">
              <input
                type="checkbox"
                checked={unmasteredFirst}
                onChange={(event) => {
                  const checked = event.target.checked
                  setUnmasteredFirst(checked)
                  startNewRound(pool, roundSize, checked)
                }}
              />
              <span>优先抽未斩与待巩固题</span>
            </label>
          )}
        </div>
      </div>

      {totalInDeck > 0 && (
        <div className="drill-progress-wrap">
          <div className="drill-progress-meta">
            <span>
              本轮进度{' '}
              <strong>
                {Math.min(cursor + (isRoundFinished ? 0 : 1), totalInDeck)} /{' '}
                {totalInDeck}
              </strong>
            </span>
            <span className="drill-counters">
              已斩 <strong>{slashedKeys.length}</strong> · 巩固{' '}
              <strong>{reviewKeys.length}</strong>
              {streak >= 2 && (
                <span className="streak-pill">连续已斩 {streak}</span>
              )}
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {totalInDeck === 0 ? (
        <article className="card drill-empty">
          <h3>当前筛选范围内暂无可刷题目</h3>
          <p className="muted">
            {pool === 'review-only'
              ? '目前没有标记为「待二刷 / 需巩固」的题目，可切换至 CodeTop 极高频或全部混合继续刷题。'
              : '请切换上方题库或点击「重新抽题」。'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setPool('mixed')
              startNewRound('mixed', roundSize, unmasteredFirst)
            }}
          >
            切回全部混合开刷
          </button>
        </article>
      ) : isRoundFinished ? (
        <article className="card drill-summary">
          <p className="eyebrow">ROUND COMPLETE</p>
          <h2>本轮速刷完成</h2>
          <p className="muted">
            所有状态已实时同步至云端题单进度（含重测卡片 {requeuedCount} 次）。
          </p>

          <div className="drill-summary-stats">
            <div className="summary-stat">
              <span className="stat-label">本轮已斩</span>
              <strong className="stat-value text-success">
                {slashedKeys.length}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="stat-label">标为待巩固</span>
              <strong className="stat-value text-warn">
                {reviewKeys.length}
              </strong>
            </div>
            <div className="summary-stat">
              <span className="stat-label">本轮完成卡数</span>
              <strong className="stat-value">{totalInDeck}</strong>
            </div>
          </div>

          <div className="drill-summary-actions">
            {slashedKeys.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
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
              className="btn btn-secondary"
              onClick={() => startNewRound(pool, roundSize, unmasteredFirst)}
            >
              再来一轮（{roundSize} 题）
            </button>
          </div>
        </article>
      ) : (
        currentCard && (
          <article className="card flashcard">
            <div className="flashcard-head">
              <div className="badge-group">
                <span
                  className={`badge ${
                    currentCard.kind === 'algo' ? 'tag-carl' : 'tag-bagu'
                  }`}
                >
                  {currentCard.badgePrimary}
                </span>
                {currentCard.badgeSecondary && (
                  <span
                    className={`diff-tag ${
                      currentCard.badgeSecondary === '简单'
                        ? 'diff-easy'
                        : currentCard.badgeSecondary === '中等'
                          ? 'diff-medium'
                          : 'diff-hard'
                    }`}
                  >
                    {currentCard.badgeSecondary}
                  </span>
                )}
                {currentCard.isRequeue && (
                  <span className="badge badge-dirty">本轮重测</span>
                )}
              </div>

              {currentCard.algo && (
                <a
                  href={`https://leetcode.cn/problems/${currentCard.algo.slug}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="link-btn"
                >
                  去力扣原题 ↗
                </a>
              )}
            </div>

            <div className="flashcard-question">
              <h3 className="flashcard-title">{currentCard.title}</h3>
              {currentCard.kind === 'bagu' && currentCard.bagu ? (
                <p className="flashcard-prompt">
                  <strong>面试自测追问：</strong>
                  {currentCard.bagu.prompts}
                </p>
              ) : (
                <p className="flashcard-prompt">
                  请先在脑中口述：1）使用什么数据结构或算法范式？2）核心循环不变量 / 状态转移是什么？3）时间和空间复杂度及易错边界？
                </p>
              )}
            </div>

            {!revealed ? (
              <div className="flashcard-front-actions">
                <button
                  type="button"
                  className="btn btn-primary flash-reveal-btn"
                  onClick={() => setRevealed(true)}
                >
                  翻看精讲与答案
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleSkip}
                >
                  暂跳过本题
                </button>
              </div>
            ) : (
              <div className="flashcard-answer">
                {currentCard.kind === 'bagu' && currentCard.bagu ? (
                  <div className="explain-box">
                    <span className="explain-heading">核心原理精讲</span>
                    <ul className="explain-bullets">
                      {currentCard.bagu.explanation.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ) : currentCard.algo ? (
                  <div className="explain-box">
                    <span className="explain-heading">一、核心直觉与切入思路</span>
                    <p className="explain-text">
                      {activeSolution ? activeSolution.intuition : currentCard.algo.idea}
                    </p>

                    {activeSolution && (
                      <>
                        <span className="explain-heading">二、分步拆解</span>
                        <ol className="guide-steps">
                          {activeSolution.steps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>

                        <span className="explain-heading">三、高频易错点</span>
                        <ul className="explain-bullets">
                          {activeSolution.pitfalls.map((pitfall, idx) => (
                            <li key={idx}>{pitfall}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    <p className="explain-meta">
                      <strong>复杂度：</strong>
                      {currentCard.algo.complexity}
                    </p>

                    {activeSolution && (
                      <div className="flash-code-toggle">
                        <button
                          type="button"
                          className="mini-btn"
                          onClick={() => setShowJavaCode((prev) => !prev)}
                        >
                          {showJavaCode ? '收起 Java 逐行注释答案' : '展开 Java 逐行注释答案'}
                        </button>
                        {showJavaCode && (
                          <button
                            type="button"
                            className="mini-btn"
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
                      <pre className="code-block">
                        <code>{activeSolution.javaCode}</code>
                      </pre>
                    )}
                  </div>
                ) : null}

                <div className="verdict-grid">
                  <button
                    type="button"
                    disabled={busy}
                    className="verdict-btn verdict-forgot"
                    onClick={() => void handleVerdict('forgot')}
                  >
                    <strong>不会</strong>
                    <span>稍后重测（标待巩固）</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    className="verdict-btn verdict-fuzzy"
                    onClick={() => void handleVerdict('fuzzy')}
                  >
                    <strong>有印象</strong>
                    <span>标为待巩固</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    className="verdict-btn verdict-slash"
                    onClick={() => void handleVerdict('slash')}
                  >
                    <strong>已斩！</strong>
                    <span>已掌握 · 下一题</span>
                  </button>
                </div>

                <p className="kbd-hint">
                  桌面快捷键：Space 翻牌 · 1 不会 · 2 有印象 · 3 已斩
                </p>
              </div>
            )}
          </article>
        )
      )}
    </section>
  )
}
