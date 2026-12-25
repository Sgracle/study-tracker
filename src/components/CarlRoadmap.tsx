import { useState } from 'react'
import { CARL_CHAPTERS, CODETOP_GROUPS } from '../data/curriculum'
import type { AlgoProblem } from '../data/curriculum'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'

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

  function toggleExplain(key: string) {
    if (expandAll) {
      // Switching off global expandAll while keeping all others expanded is unnecessary;
      // simply toggle off expandAll and collapse the clicked item.
      setExpandAll(false)
      setExpandedKeys({ [key]: false })
      return
    }
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function handleToggleExpandAll() {
    const next = !expandAll
    setExpandAll(next)
    setExpandedKeys({})
  }

  return (
    <section className="card curriculum-card">
      <div className="section-head">
        <div>
          <h2>
            {trackMode === 'codetop'
              ? 'CodeTop 后端面试高频题单'
              : '《代码随想录》系统刷题清单'}
          </h2>
          <p className="muted">
            每题均附核心解题思路与复杂度分析；两份题单共享同题号进度，点击「+ 记入 {activeDate}」自动累加当日刷题数。
          </p>
        </div>

        <div className="track-switcher" role="tablist" aria-label="题单路线切换">
          <button
            type="button"
            className={`seg-btn ${trackMode === 'codetop' ? 'seg-btn-active' : ''}`}
            onClick={() => handleTrackSwitch('codetop')}
          >
            CodeTop 高频（主推）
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
            onClick={handleToggleExpandAll}
          >
            {expandAll ? '收起全部思路' : '展开全部思路'}
          </button>

          <input
            type="search"
            className="search-input"
            placeholder="按题号或题目名称搜索（如 146 / LRU / 反转链表）..."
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
                          {trackMode === 'codetop' && problem.frequency && (
                            <span
                              className={`freq-tag ${
                                problem.frequency === '极高频'
                                  ? 'freq-hot'
                                  : 'freq-normal'
                              }`}
                            >
                              {problem.frequency}
                            </span>
                          )}
                          <a
                            href={`https://leetcode.cn/problems/${problem.slug}/`}
                            target="_blank"
                            rel="noreferrer"
                            className="problem-link"
                          >
                            LC {problem.lcNumber}. {problem.title} ↗
                          </a>
                        </div>

                        <div className="problem-controls">
                          <button
                            type="button"
                            className={`mini-btn ${
                              expanded ? 'mini-btn-explain-open' : ''
                            }`}
                            onClick={() => toggleExplain(problem.key)}
                          >
                            {expanded ? '收起思路' : '解题思路'}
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
                        <div className="explain-box">
                          <p className="explain-text">
                            <strong>思路要点：</strong>
                            {problem.idea}
                          </p>
                          <p className="explain-meta">
                            <strong>复杂度：</strong>
                            {problem.complexity}
                          </p>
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
