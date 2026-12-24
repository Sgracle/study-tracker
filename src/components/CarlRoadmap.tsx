import { useState } from 'react'
import { CARL_CHAPTERS } from '../data/curriculum'
import type { CarlProblem } from '../data/curriculum'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'

interface CarlRoadmapProps {
  activeDate: string
  draftProblemIds: string[]
  progressMap: ProgressMap
  updatingKey: string | null
  onUpdateStatus: (itemKey: string, nextStatus: ProgressStatus | null) => Promise<void>
  onAddProblemToDraft: (chapterTitle: string, problem: CarlProblem) => Promise<void>
}

type StatusFilter = 'all' | 'todo' | 'done' | 'review'

export function CarlRoadmap({
  activeDate,
  draftProblemIds,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onAddProblemToDraft,
}: CarlRoadmapProps) {
  const [selectedChapter, setSelectedChapter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [keyword, setKeyword] = useState('')

  const normalizedKeyword = keyword.trim().toLowerCase()

  const visibleChapters = CARL_CHAPTERS.filter(
    (chapter) => selectedChapter === 'all' || chapter.id === selectedChapter,
  )

  return (
    <section className="card curriculum-card">
      <div className="section-head">
        <div>
          <h2>《代码随想录》核心刷题清单</h2>
          <p className="muted">
            点击「+ 记入 {activeDate}」会自动将该题标记为已刷、累加当日刷题数并填入学习记录。
          </p>
        </div>
      </div>

      <div className="filter-toolbar">
        <div className="chapter-pills" role="tablist" aria-label="代码随想录章节">
          <button
            type="button"
            className={`pill ${selectedChapter === 'all' ? 'pill-active' : ''}`}
            onClick={() => setSelectedChapter('all')}
          >
            全部章节
          </button>
          {CARL_CHAPTERS.map((chapter) => {
            const doneCount = chapter.problems.filter(
              (p) => Boolean(progressMap[p.key]),
            ).length
            return (
              <button
                key={chapter.id}
                type="button"
                className={`pill ${selectedChapter === chapter.id ? 'pill-active' : ''}`}
                onClick={() => setSelectedChapter(chapter.id)}
              >
                {chapter.title} ({doneCount}/{chapter.problems.length})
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

          <input
            type="search"
            className="search-input"
            placeholder="按题号或题目名称搜索（如 142 / 环形链表）..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
      </div>

      <div className="chapter-groups">
        {visibleChapters.map((chapter) => {
          const filteredProblems = chapter.problems.filter((problem) => {
            const status = progressMap[problem.key] ?? null
            if (statusFilter === 'todo' && status !== null) return false
            if (statusFilter === 'done' && status !== 'done') return false
            if (statusFilter === 'review' && status !== 'review') return false

            if (normalizedKeyword) {
              const target = `${problem.lcNumber} ${problem.title}`.toLowerCase()
              if (!target.includes(normalizedKeyword)) return false
            }
            return true
          })

          if (filteredProblems.length === 0) return null

          const solvedInChapter = chapter.problems.filter((p) =>
            Boolean(progressMap[p.key]),
          ).length

          return (
            <div key={chapter.id} className="chapter-block">
              <div className="chapter-header">
                <h3>{chapter.title}</h3>
                <span className="muted">
                  已完成 {solvedInChapter} / {chapter.problems.length}
                </span>
              </div>

              <ul className="problem-list">
                {filteredProblems.map((problem) => {
                  const status = progressMap[problem.key] ?? null
                  const inDraft = draftProblemIds.includes(problem.key)
                  const busy = updatingKey === problem.key

                  return (
                    <li
                      key={problem.key}
                      className={`problem-row ${
                        status === 'done'
                          ? 'problem-row-done'
                          : status === 'review'
                            ? 'problem-row-review'
                            : ''
                      }`}
                    >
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
                            void onAddProblemToDraft(chapter.title, problem)
                          }
                        >
                          {inDraft ? '已在当日记录' : `+ 记入 ${activeDate}`}
                        </button>
                      </div>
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
