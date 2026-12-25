import { useState } from 'react'
import { CARL_CHAPTERS, CODETOP_GROUPS } from '../data/curriculum'
import type { AlgoProblem } from '../data/curriculum'
import { loadProblemAnimation } from '../data/animations'
import type { ProblemAnimation } from '../data/animations'
import { loadAllSolutions, loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'
import { AlgoVisualizer } from './AlgoVisualizer'

interface CarlRoadmapProps {
  activeDate: string
  draftProblemIds: string[]
  progressMap: ProgressMap
  updatingKey: string | null
  onUpdateStatus: (itemKey: string, nextStatus: ProgressStatus | null) => Promise<void>
  onAddProblemToDraft: (
    sourceLabel: string,
    groupTitle: string,
    problem: AlgoProblem,
  ) => Promise<void>
}

type TrackMode = 'codetop' | 'carl'
type StatusFilter = 'all' | 'todo' | 'done' | 'review'
type DetailTab = 'guide' | 'anim' | 'code'

export function CarlRoadmap({
  activeDate,
  draftProblemIds,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onAddProblemToDraft,
}: CarlRoadmapProps) {
  const [trackMode, setTrackMode] = useState<TrackMode>('codetop')
  const [selectedGroup, setSelectedGroup] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [onlyTopFreq, setOnlyTopFreq] = useState(false)
  const [keyword, setKeyword] = useState('')

  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({})
  const [expandAll, setExpandAll] = useState(false)
  const [detailTabs, setDetailTabs] = useState<Record<string, DetailTab>>({})
  const [solutions, setSolutions] = useState<Record<string, SolutionDetail>>({})
  const [animations, setAnimations] = useState<Record<string, ProblemAnimation>>({})
  const [loadingKeys, setLoadingKeys] = useState<Record<string, boolean>>({})
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const groups = trackMode === 'codetop' ? CODETOP_GROUPS : CARL_CHAPTERS
  const sourceLabel = trackMode === 'codetop' ? 'CodeTop' : '代码随想录'
  const normalizedKeyword = keyword.trim().toLowerCase()

  const visibleGroups = groups.filter(
    (group) => selectedGroup === 'all' || group.id === selectedGroup,
  )

  function handleTrackSwitch(nextTrack: TrackMode) {
    setTrackMode(nextTrack)
    setSelectedGroup('all')
    if (nextTrack !== 'codetop') {
      setOnlyTopFreq(false)
    }
  }

  function isExpanded(key: string): boolean {
    return expandAll || Boolean(expandedKeys[key])
  }

  async function ensureAssetsLoaded(lcNumber: string) {
    const needSol = !solutions[lcNumber]
    const needAnim = !animations[lcNumber]
    if ((!needSol && !needAnim) || loadingKeys[lcNumber]) return

    setLoadingKeys((prev) => ({ ...prev, [lcNumber]: true }))
    try {
      const [detail, anim] = await Promise.all([
        needSol ? loadSolutionDetail(lcNumber) : Promise.resolve(null),
        needAnim ? loadProblemAnimation(lcNumber) : Promise.resolve(null),
      ])
      if (detail) {
        setSolutions((prev) => ({ ...prev, [lcNumber]: detail }))
      }
      if (anim) {
        setAnimations((prev) => ({ ...prev, [lcNumber]: anim }))
      }
    } finally {
      setLoadingKeys((prev) => ({ ...prev, [lcNumber]: false }))
    }
  }

  async function toggleExplain(problem: AlgoProblem, preferredTab?: DetailTab) {
    const currentlyOpen = isExpanded(problem.key)
    const currentTab = detailTabs[problem.key] ?? 'guide'

    if (currentlyOpen && (!preferredTab || preferredTab === currentTab)) {
      if (expandAll) {
        setExpandAll(false)
        setExpandedKeys({ [problem.key]: false })
      } else {
        setExpandedKeys((prev) => ({ ...prev, [problem.key]: false }))
      }
      return
    }

    if (preferredTab) {
      setDetailTabs((prev) => ({ ...prev, [problem.key]: preferredTab }))
    }
    setExpandedKeys((prev) => ({ ...prev, [problem.key]: true }))
    await ensureAssetsLoaded(problem.lcNumber)
  }

  async function handleToggleExpandAll() {
    const next = !expandAll
    setExpandAll(next)
    setExpandedKeys({})
    if (next) {
      const all = await loadAllSolutions()
      setSolutions((prev) => ({ ...prev, ...all }))
    }
  }

  async function handleCopyCode(problemKey: string, code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedKey(problemKey)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === problemKey ? null : prev))
      }, 1500)
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins; ignore quietly
    }
  }

  return (
    <section className="card curriculum-card">
      <div className="section-head">
        <div>
          <h2>
            {trackMode === 'codetop'
              ? 'CodeTop 官网高频 Top 100 题单'
              : '《代码随想录》系统刷题清单'}
          </h2>
          <p className="muted">
            {trackMode === 'codetop'
              ? '同步 codetop.cc 面试考频排序前 100 题，每题含随想录精讲、原理动图与逐行注释 Java 答案。'
              : '按章节系统刷题，两份题单共享同题号云端进度，零重复打卡。'}
          </p>
        </div>

        <div className="track-switcher" role="tablist" aria-label="题单路线切换">
          <button
            type="button"
            className={`seg-btn ${trackMode === 'codetop' ? 'seg-btn-active' : ''}`}
            onClick={() => handleTrackSwitch('codetop')}
          >
            CodeTop Top 100
          </button>
          <button
            type="button"
            className={`seg-btn ${trackMode === 'carl' ? 'seg-btn-active' : ''}`}
            onClick={() => handleTrackSwitch('carl')}
          >
            代码随想录
          </button>
        </div>
      </div>

      <div className="filter-toolbar">
        <div className="chapter-pills" role="tablist" aria-label="题单专题分类">
          <button
            type="button"
            className={`pill ${selectedGroup === 'all' ? 'pill-active' : ''}`}
            onClick={() => setSelectedGroup('all')}
          >
            全部专题
          </button>
          {groups.map((group) => {
            const doneCount = group.problems.filter((p) =>
              Boolean(progressMap[p.key]),
            ).length
            return (
              <button
                key={group.id}
                type="button"
                className={`pill ${selectedGroup === group.id ? 'pill-active' : ''}`}
                onClick={() => setSelectedGroup(group.id)}
              >
                {group.title} ({doneCount}/{group.problems.length})
              </button>
            )
          })}
        </div>

        <div className="filter-row">
          <div className="segmented">
            {(
              [
                ['all', '全部'],
                ['todo', '未刷'],
                ['done', '已刷'],
                ['review', '待二刷'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`seg-btn ${statusFilter === val ? 'seg-btn-active' : ''}`}
                onClick={() => setStatusFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>

          {trackMode === 'codetop' && (
            <button
              type="button"
              className={`mini-btn ${onlyTopFreq ? 'mini-btn-freq-active' : ''}`}
              onClick={() => setOnlyTopFreq((prev) => !prev)}
            >
              {onlyTopFreq ? '✓ 仅看极高频' : '筛选极高频'}
            </button>
          )}

          <button
            type="button"
            className="mini-btn"
            onClick={() => void handleToggleExpandAll()}
          >
            {expandAll ? '收起全部详解' : '展开全部详解'}
          </button>

          <input
            type="search"
            className="search-input"
            placeholder="按题号、名称或算法思路搜索（如 146 / LRU / 背包）..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
      </div>

      <div className="chapter-groups">
        {visibleGroups.map((group) => {
          const filteredProblems = group.problems.filter((problem) => {
            const status = progressMap[problem.key] ?? null
            if (statusFilter === 'todo' && status !== null) return false
            if (statusFilter === 'done' && status !== 'done') return false
            if (statusFilter === 'review' && status !== 'review') return false
            if (onlyTopFreq && problem.frequency !== '极高频') return false

            if (normalizedKeyword) {
              const target =
                `${problem.lcNumber} ${problem.title} ${problem.idea}`.toLowerCase()
              if (!target.includes(normalizedKeyword)) return false
            }
            return true
          })

          if (filteredProblems.length === 0) return null

          const solvedInGroup = group.problems.filter((p) =>
            Boolean(progressMap[p.key]),
          ).length

          return (
            <div key={group.id} className="chapter-block">
              <div className="chapter-header">
                <h3>{group.title}</h3>
                <span className="muted">
                  已完成 {solvedInGroup} / {group.problems.length}
                </span>
              </div>

              <ul className="problem-list">
                {filteredProblems.map((problem) => {
                  const status = progressMap[problem.key] ?? null
                  const inDraft = draftProblemIds.includes(problem.key)
                  const busy = updatingKey === problem.key
                  const expanded = isExpanded(problem.key)
                  const activeDetailTab = detailTabs[problem.key] ?? 'guide'
                  const detail = solutions[problem.lcNumber]
                  const anim = animations[problem.lcNumber]
                  const isLoadingDetail = Boolean(loadingKeys[problem.lcNumber])

                  return (
                    <li
                      key={problem.key}
                      className={`problem-card ${
                        status === 'done'
                          ? 'problem-row-done'
                          : status === 'review'
                            ? 'problem-row-review'
                            : ''
                      }`}
                    >
                      <div className="problem-top-row">
                        <div className="problem-info">
                          {trackMode === 'codetop' && problem.codetopRank && (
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
                          {trackMode === 'codetop' && problem.codetopFreq && (
                            <span
                              className={`freq-tag ${
                                problem.frequency === '极高频'
                                  ? 'freq-hot'
                                  : 'freq-normal'
                              }`}
                            >
                              考频 {problem.codetopFreq}
                            </span>
                          )}
                          <a
                            href={`https://leetcode.cn/problems/${problem.slug}/`}
                            target="_blank"
                            rel="noreferrer"
                            className="problem-link"
                          >
                            {problem.lcNumber === 'offer22'
                              ? `${problem.title} ↗`
                              : `LC ${problem.lcNumber}. ${problem.title} ↗`}
                          </a>
                        </div>

                        <div className="problem-controls">
                          <button
                            type="button"
                            className={`mini-btn ${
                              expanded && activeDetailTab === 'guide'
                                ? 'mini-btn-explain-open'
                                : ''
                            }`}
                            onClick={() => void toggleExplain(problem, 'guide')}
                          >
                            {expanded && activeDetailTab === 'guide'
                              ? '收起精讲'
                              : '随想录精讲'}
                          </button>

                          <button
                            type="button"
                            className={`mini-btn ${
                              expanded && activeDetailTab === 'anim'
                                ? 'mini-btn-explain-open'
                                : ''
                            }`}
                            onClick={() => void toggleExplain(problem, 'anim')}
                          >
                            {expanded && activeDetailTab === 'anim'
                              ? '收起动图'
                              : '动图演示'}
                          </button>

                          <button
                            type="button"
                            className={`mini-btn ${
                              expanded && activeDetailTab === 'code'
                                ? 'mini-btn-explain-open'
                                : ''
                            }`}
                            onClick={() => void toggleExplain(problem, 'code')}
                          >
                            {expanded && activeDetailTab === 'code'
                              ? '收起答案'
                              : 'Java 注释答案'}
                          </button>

                          <div className="status-toggles">
                            <button
                              type="button"
                              disabled={busy}
                              className={`mini-btn ${
                                status === 'done' ? 'mini-btn-done' : ''
                              }`}
                              onClick={() =>
                                void onUpdateStatus(
                                  problem.key,
                                  status === 'done' ? null : 'done',
                                )
                              }
                            >
                              {status === 'done' ? '✓ 已刷' : '标为已刷'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              className={`mini-btn ${
                                status === 'review' ? 'mini-btn-review' : ''
                              }`}
                              onClick={() =>
                                void onUpdateStatus(
                                  problem.key,
                                  status === 'review' ? null : 'review',
                                )
                              }
                            >
                              {status === 'review' ? '★ 待二刷' : '待二刷'}
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={busy || inDraft}
                            className={`btn ${
                              inDraft ? 'btn-secondary' : 'btn-primary'
                            } btn-compact`}
                            onClick={() =>
                              void onAddProblemToDraft(
                                sourceLabel,
                                group.title,
                                problem,
                              )
                            }
                          >
                            {inDraft ? '已在当日记录' : `+ 记入 ${activeDate}`}
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="solution-drawer">
                          <div className="solution-drawer-bar">
                            <div className="segmented">
                              <button
                                type="button"
                                className={`seg-btn ${
                                  activeDetailTab === 'guide' ? 'seg-btn-active' : ''
                                }`}
                                onClick={() =>
                                  setDetailTabs((prev) => ({
                                    ...prev,
                                    [problem.key]: 'guide',
                                  }))
                                }
                              >
                                随想录精讲
                              </button>
                              <button
                                type="button"
                                className={`seg-btn ${
                                  activeDetailTab === 'anim' ? 'seg-btn-active' : ''
                                }`}
                                onClick={() => {
                                  setDetailTabs((prev) => ({
                                    ...prev,
                                    [problem.key]: 'anim',
                                  }))
                                  void ensureAssetsLoaded(problem.lcNumber)
                                }}
                              >
                                动图演示
                              </button>
                              <button
                                type="button"
                                className={`seg-btn ${
                                  activeDetailTab === 'code' ? 'seg-btn-active' : ''
                                }`}
                                onClick={() =>
                                  setDetailTabs((prev) => ({
                                    ...prev,
                                    [problem.key]: 'code',
                                  }))
                                }
                              >
                                Java 注释答案
                              </button>
                            </div>

                            {activeDetailTab === 'code' && detail && (
                              <button
                                type="button"
                                className="mini-btn"
                                onClick={() =>
                                  void handleCopyCode(problem.key, detail.javaCode)
                                }
                              >
                                {copiedKey === problem.key ? '已复制 ✓' : '复制 Java 代码'}
                              </button>
                            )}
                          </div>

                          {activeDetailTab === 'anim' ? (
                            anim ? (
                              <AlgoVisualizer
                                key={problem.key}
                                animation={anim}
                              />
                            ) : (
                              <p className="muted">正在加载原理动画演示...</p>
                            )
                          ) : isLoadingDetail || !detail ? (
                            <p className="muted">正在加载精讲与注释代码...</p>
                          ) : activeDetailTab === 'guide' ? (
                            <div className="guide-sections">
                              <div className="guide-section">
                                <span className="explain-heading">一、核心直觉与切入思路</span>
                                <p className="explain-text">{detail.intuition}</p>
                              </div>

                              <div className="guide-section">
                                <span className="explain-heading">二、分步拆解</span>
                                <ol className="guide-steps">
                                  {detail.steps.map((step, idx) => (
                                    <li key={idx}>{step}</li>
                                  ))}
                                </ol>
                              </div>

                              <div className="guide-section">
                                <span className="explain-heading">三、高频易错点与边界</span>
                                <ul className="explain-bullets">
                                  {detail.pitfalls.map((pitfall, idx) => (
                                    <li key={idx}>{pitfall}</li>
                                  ))}
                                </ul>
                              </div>

                              <p className="explain-meta">
                                <strong>复杂度分析：</strong>
                                {problem.complexity}
                              </p>
                            </div>
                          ) : (
                            <pre className="code-block">
                              <code>{detail.javaCode}</code>
                            </pre>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
