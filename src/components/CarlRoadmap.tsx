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
  const [searchOpen, setSearchOpen] = useState(false)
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

  const showGroupHeading =
    trackMode === 'carl' && selectedGroup === 'all' && !normalizedKeyword

  return (
    <section className="card curriculum-card roadmap-clean-card">
      <div className="roadmap-top-bar">
        <div className="track-switcher" role="tablist" aria-label="题单路线切换">
          <button
            type="button"
            className={`seg-btn ${trackMode === 'codetop' ? 'seg-btn-active' : ''}`}
            onClick={() => handleTrackSwitch('codetop')}
          >
            CodeTop
          </button>
          <button
            type="button"
            className={`seg-btn ${trackMode === 'carl' ? 'seg-btn-active' : ''}`}
            onClick={() => handleTrackSwitch('carl')}
          >
            随想录
          </button>
        </div>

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
          className="search-input roadmap-search-input"
          placeholder="题号或名称"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      )}

      <div className="chapter-pills roadmap-pills" role="tablist" aria-label="范围筛选">
        <button
          type="button"
          className={`pill ${selectedGroup === 'all' ? 'pill-active' : ''}`}
          onClick={() => setSelectedGroup('all')}
        >
          全部
        </button>
        {groups.map((group) => (
          <button
            key={group.id}
            type="button"
            className={`pill ${selectedGroup === group.id ? 'pill-active' : ''}`}
            onClick={() => setSelectedGroup(group.id)}
          >
            {group.title}
          </button>
        ))}
      </div>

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
              {showGroupHeading && (
                <div className="chapter-header">
                  <h3>{group.title}</h3>
                </div>
              )}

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
                              ×{problem.codetopFreq}
                            </span>
                          )}
                          <span className="problem-title-text">{displayTitle}</span>
                        </div>

                        <span className="problem-expand-cue" aria-hidden="true">
                          {expanded ? '▴' : '▾'}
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
                                题目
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
                                动图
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
                                精讲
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
                                Java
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
                                    : '复制'}
                                </button>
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
                            isLoading || !stmt ? (
                              <p className="muted">加载中...</p>
                            ) : (
                              <div className="statement-box">
                                <p className="statement-desc">{stmt.description}</p>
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
                                        <p className="example-note">{ex.note}</p>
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
                            ) : (
                              <p className="muted">加载中...</p>
                            )
                          ) : isLoading || !detail ? (
                            <p className="muted">加载中...</p>
                          ) : activeDetailTab === 'guide' ? (
                            <div className="guide-sections">
                              <div className="guide-section">
                                <span className="explain-heading">思路</span>
                                <p className="explain-text">{detail.intuition}</p>
                              </div>

                              <div className="guide-section">
                                <span className="explain-heading">步骤</span>
                                <ol className="guide-steps">
                                  {detail.steps.map((step, idx) => (
                                    <li key={idx}>{step}</li>
                                  ))}
                                </ol>
                              </div>

                              <div className="guide-section">
                                <span className="explain-heading">边界</span>
                                <ul className="explain-bullets">
                                  {detail.pitfalls.map((pitfall, idx) => (
                                    <li key={idx}>{pitfall}</li>
                                  ))}
                                </ul>
                              </div>

                              <p className="explain-meta">{problem.complexity}</p>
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
