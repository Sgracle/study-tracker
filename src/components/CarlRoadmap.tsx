import { useState } from 'react'
import { loadProblemAnimation } from '../data/animations'
import type { ProblemAnimation } from '../data/animations'
import { CARL_CHAPTERS, CODETOP_GROUPS } from '../data/curriculum'
import type { AlgoProblem } from '../data/curriculum'
import { loadSolutionDetail } from '../data/solutions'
import type { SolutionDetail } from '../data/solutions'
import { loadProblemStatement } from '../data/statements'
import type { ProblemStatement } from '../data/statements'
import { AlgoVisualizer } from './AlgoVisualizer'

type TrackMode = 'codetop' | 'carl'
type DetailTab = 'statement' | 'anim' | 'guide' | 'code'

export function CarlRoadmap() {
  const [trackMode, setTrackMode] = useState<TrackMode>('codetop')
  const [selectedGroup, setSelectedGroup] = useState<string>('all')
  const [onlyTopFreq, setOnlyTopFreq] = useState(false)
  const [keyword, setKeyword] = useState('')

  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({})
  const [detailTabs, setDetailTabs] = useState<Record<string, DetailTab>>({})
  const [statements, setStatements] = useState<Record<string, ProblemStatement>>({})
  const [solutions, setSolutions] = useState<Record<string, SolutionDetail>>({})
  const [animations, setAnimations] = useState<Record<string, ProblemAnimation>>({})
  const [loadingKeys, setLoadingKeys] = useState<Record<string, boolean>>({})
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const groups = trackMode === 'codetop' ? CODETOP_GROUPS : CARL_CHAPTERS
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

  async function ensureAssetsLoaded(lcNumber: string) {
    const needStmt = !statements[lcNumber]
    const needSol = !solutions[lcNumber]
    const needAnim = !animations[lcNumber]
    if ((!needStmt && !needSol && !needAnim) || loadingKeys[lcNumber]) return

    setLoadingKeys((prev) => ({ ...prev, [lcNumber]: true }))
    try {
      const [stmt, detail, anim] = await Promise.all([
        needStmt ? loadProblemStatement(lcNumber) : Promise.resolve(null),
        needSol ? loadSolutionDetail(lcNumber) : Promise.resolve(null),
        needAnim ? loadProblemAnimation(lcNumber) : Promise.resolve(null),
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
    } finally {
      setLoadingKeys((prev) => ({ ...prev, [lcNumber]: false }))
    }
  }

  async function handleToggleProblem(problem: AlgoProblem) {
    const nextOpen = !expandedKeys[problem.key]
    setExpandedKeys((prev) => ({ ...prev, [problem.key]: nextOpen }))
    if (nextOpen) {
      await ensureAssetsLoaded(problem.lcNumber)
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
      // Ignore clipboard failure
    }
  }

  return (
    <section className="card curriculum-card">
      <div className="section-head">
        <div>
          <h2>
            {trackMode === 'codetop'
              ? 'CodeTop 官网高频 Top 100 一站式学习'
              : '《代码随想录》系统专题一站式学习'}
          </h2>
          <p className="muted">
            点击任意题目展开完整学习工作区：原题描述 → 原理动图 → 随想录精讲 → 逐行注释 Java 答案。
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
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              className={`pill ${selectedGroup === group.id ? 'pill-active' : ''}`}
              onClick={() => setSelectedGroup(group.id)}
            >
              {group.title} ({group.problems.length})
            </button>
          ))}
        </div>

        <div className="filter-row">
          {trackMode === 'codetop' && (
            <button
              type="button"
              className={`mini-btn ${onlyTopFreq ? 'mini-btn-freq-active' : ''}`}
              onClick={() => setOnlyTopFreq((prev) => !prev)}
            >
              {onlyTopFreq ? '✓ 仅看 Top 40 极高频' : '筛选 Top 40 极高频'}
            </button>
          )}

          <input
            type="search"
            className="search-input"
            placeholder="按题号、名称或算法思路搜索（如 146 / LRU / 链表）..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
      </div>

      <div className="chapter-groups">
        {visibleGroups.map((group) => {
          const filteredProblems = group.problems.filter((problem) => {
            if (onlyTopFreq && problem.frequency !== '极高频') return false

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
              <div className="chapter-header">
                <h3>{group.title}</h3>
                <span className="muted">共 {filteredProblems.length} 题</span>
              </div>

              <ul className="problem-list">
                {filteredProblems.map((problem) => {
                  const expanded = Boolean(expandedKeys[problem.key])
                  const activeDetailTab = detailTabs[problem.key] ?? 'statement'
                  const stmt = statements[problem.lcNumber]
                  const detail = solutions[problem.lcNumber]
                  const anim = animations[problem.lcNumber]
                  const isLoading = Boolean(loadingKeys[problem.lcNumber])

                  const displayTitle =
                    problem.lcNumber === 'offer22'
                      ? problem.title
                      : `LC ${problem.lcNumber}. ${problem.title}`

                  return (
                    <li
                      key={problem.key}
                      className={`problem-card problem-study-card ${
                        expanded ? 'problem-card-open' : ''
                      }`}
                    >
                      <button
                        type="button"
                        className="problem-row-trigger"
                        aria-expanded={expanded}
                        onClick={() => void handleToggleProblem(problem)}
                      >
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
                          <span className="problem-title-text">{displayTitle}</span>
                        </div>

                        <span className="problem-expand-cue">
                          {expanded ? '收起 ▴' : '学习 ▾'}
                        </span>
                      </button>

                      {expanded && (
                        <div className="solution-drawer">
                          <div className="solution-drawer-bar">
                            <div className="segmented study-tabs-4">
                              <button
                                type="button"
                                className={`seg-btn ${
                                  activeDetailTab === 'statement'
                                    ? 'seg-btn-active'
                                    : ''
                                }`}
                                onClick={() =>
                                  setDetailTabs((prev) => ({
                                    ...prev,
                                    [problem.key]: 'statement',
                                  }))
                                }
                              >
                                题目描述
                              </button>
                              <button
                                type="button"
                                className={`seg-btn ${
                                  activeDetailTab === 'anim'
                                    ? 'seg-btn-active'
                                    : ''
                                }`}
                                onClick={() =>
                                  setDetailTabs((prev) => ({
                                    ...prev,
                                    [problem.key]: 'anim',
                                  }))
                                }
                              >
                                动图演示
                              </button>
                              <button
                                type="button"
                                className={`seg-btn ${
                                  activeDetailTab === 'guide'
                                    ? 'seg-btn-active'
                                    : ''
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
                                  activeDetailTab === 'code'
                                    ? 'seg-btn-active'
                                    : ''
                                }`}
                                onClick={() =>
                                  setDetailTabs((prev) => ({
                                    ...prev,
                                    [problem.key]: 'code',
                                  }))
                                }
                              >
                                Java 答案
                              </button>
                            </div>

                            <div className="drawer-util-actions">
                              {activeDetailTab === 'code' && detail && (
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
                                    : '复制代码'}
                                </button>
                              )}
                              <a
                                href={`https://leetcode.cn/problems/${problem.slug}/`}
                                target="_blank"
                                rel="noreferrer"
                                className="mini-btn drawer-lc-link"
                              >
                                力扣原题 ↗
                              </a>
                            </div>
                          </div>

                          {activeDetailTab === 'statement' ? (
                            isLoading || !stmt ? (
                              <p className="muted">正在加载题目描述...</p>
                            ) : (
                              <div className="statement-box">
                                <p className="statement-desc">{stmt.description}</p>
                                <div className="example-list">
                                  {stmt.examples.map((ex, idx) => (
                                    <div key={idx} className="example-card">
                                      <span className="example-label">
                                        示例 {idx + 1}
                                      </span>
                                      <div className="example-line">
                                        <strong>输入：</strong>
                                        <code>{ex.input}</code>
                                      </div>
                                      <div className="example-line">
                                        <strong>输出：</strong>
                                        <code>{ex.output}</code>
                                      </div>
                                      {ex.note && (
                                        <p className="example-note">
                                          <strong>解释：</strong>
                                          {ex.note}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                                <p className="constraints-line">
                                  <strong>数据规模与要求：</strong>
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
                            ) : (
                              <p className="muted">正在加载原理动画演示...</p>
                            )
                          ) : isLoading || !detail ? (
                            <p className="muted">正在加载精讲与注释代码...</p>
                          ) : activeDetailTab === 'guide' ? (
                            <div className="guide-sections">
                              <div className="guide-section">
                                <span className="explain-heading">
                                  一、核心直觉与切入思路
                                </span>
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
                                <span className="explain-heading">
                                  三、高频易错点与边界
                                </span>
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
