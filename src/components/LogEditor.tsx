import type { FormEvent } from 'react'
import {
  BAGU_TOPIC_BY_KEY,
  CARL_PROBLEM_BY_KEY,
  STUDY_CONTENT_TEMPLATES,
  SUMMARY_TEMPLATES,
} from '../data/curriculum'
import type { DailyLogDraft } from '../types/dailyLog'
import { getLocalDateString } from '../types/dailyLog'

interface LogEditorProps {
  draft: DailyLogDraft
  isExisting: boolean
  isDirty: boolean
  saving: boolean
  inlineFeedback: { type: 'success' | 'error'; text: string } | null
  onDateChange: (date: string) => void
  onDraftChange: (patch: Partial<DailyLogDraft>) => void
  onRemoveProblemTag: (key: string) => void
  onRemoveTopicTag: (key: string) => void
  onJumpTab: (tab: 'carl' | 'bagu' | 'flash' | 'projects') => void
  onSave: () => Promise<void>
}

export function LogEditor({
  draft,
  isExisting,
  isDirty,
  saving,
  inlineFeedback,
  onDateChange,
  onDraftChange,
  onRemoveProblemTag,
  onRemoveTopicTag,
  onJumpTab,
  onSave,
}: LogEditorProps) {
  const today = getLocalDateString()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSave()
  }

  function adjustProblems(delta: number) {
    const nextValue = Math.max(0, draft.problems_solved + delta)
    onDraftChange({ problems_solved: nextValue })
  }

  function appendTemplate(field: 'study_content' | 'summary', templateText: string) {
    const current = draft[field].trim()
    const next = current ? `${current}\n\n${templateText}` : templateText
    onDraftChange({ [field]: next })
  }

  return (
    <form className="checkin-cards" onSubmit={handleSubmit}>
      {/* Big Card 1: Date + Big Problem Counter + Linked CodeTop Tags */}
      <section className="card big-card big-card-counter">
        <div className="section-head">
          <div>
            <span className="big-card-kicker">01 · 今日刷题计数</span>
            <h2>日期与刷题量</h2>
          </div>
          <div className="badge-group">
            {isDirty && <span className="badge badge-dirty">未保存</span>}
            <span className={`badge ${isExisting ? 'badge-saved' : 'badge-new'}`}>
              {isExisting ? '已同步云端' : '今日新建'}
            </span>
          </div>
        </div>

        <div className="big-date-row">
          <input
            type="date"
            required
            aria-label="记录日期"
            className="big-date-input"
            value={draft.log_date}
            onChange={(event) => onDateChange(event.target.value)}
          />
          {draft.log_date !== today && (
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => onDateChange(today)}
            >
              回到今天
            </button>
          )}
        </div>

        <div className="big-counter-hero">
          <div className="big-counter-display">
            <span className="big-counter-label">当日完成算法题</span>
            <div className="big-counter-number-wrap">
              <input
                type="number"
                min={0}
                step={1}
                required
                aria-label="当日刷题数量"
                className="big-counter-input"
                value={draft.problems_solved}
                onChange={(event) => {
                  const parsed = Number.parseInt(event.target.value, 10)
                  onDraftChange({
                    problems_solved: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
                  })
                }}
              />
              <span className="big-counter-unit">题</span>
            </div>
          </div>

          <div className="quick-delta-row">
            <button
              type="button"
              className="delta-btn"
              onClick={() => adjustProblems(-1)}
            >
              -1
            </button>
            <button
              type="button"
              className="delta-btn delta-btn-plus"
              onClick={() => adjustProblems(1)}
            >
              +1 题
            </button>
            <button
              type="button"
              className="delta-btn delta-btn-plus"
              onClick={() => adjustProblems(3)}
            >
              +3 题
            </button>
            <button
              type="button"
              className="delta-btn delta-btn-plus"
              onClick={() => adjustProblems(5)}
            >
              +5 题
            </button>
          </div>
        </div>

        {draft.solved_problem_ids.length > 0 && (
          <div className="tag-list">
            {draft.solved_problem_ids.map((key) => {
              const problem = CARL_PROBLEM_BY_KEY[key]
              const label = problem
                ? problem.lcNumber === 'offer22'
                  ? problem.title
                  : `LC ${problem.lcNumber} ${problem.title}`
                : key
              return (
                <span key={key} className="tag tag-carl">
                  {label}
                  <button
                    type="button"
                    className="tag-remove"
                    onClick={() => onRemoveProblemTag(key)}
                    aria-label={`移除 ${label}`}
                  >
                    ×
                  </button>
                </span>
              )
            })}
          </div>
        )}

        <div className="big-card-footer-links">
          <button
            type="button"
            className="btn btn-chip"
            onClick={() => onJumpTab('carl')}
          >
            去 CodeTop 题单勾题 +
          </button>
          <button
            type="button"
            className="btn btn-chip"
            onClick={() => onJumpTab('flash')}
          >
            去八股速刷 ⚡
          </button>
        </div>
      </section>

      {/* Big Card 2: Today's Study Content & Linked Bagu Topics */}
      <section className="card big-card">
        <div className="section-head">
          <div>
            <span className="big-card-kicker">02 · 今日学习内容</span>
            <h2>八股、题单与项目进展</h2>
          </div>
          <div className="template-bar">
            {STUDY_CONTENT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="btn-template"
                onClick={() => appendTemplate('study_content', tpl.content)}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {draft.studied_topic_ids.length > 0 && (
          <div className="tag-list">
            {draft.studied_topic_ids.map((key) => {
              const topic = BAGU_TOPIC_BY_KEY[key]
              const label = topic ? topic.title : key
              return (
                <span key={key} className="tag tag-bagu">
                  {label}
                  <button
                    type="button"
                    className="tag-remove"
                    onClick={() => onRemoveTopicTag(key)}
                    aria-label={`移除 ${label}`}
                  >
                    ×
                  </button>
                </span>
              )
            })}
          </div>
        )}

        <div className="field">
          <textarea
            rows={5}
            placeholder="记录今天复习的八股考点、刷的算法题或推进的项目模块；也可点下方按钮直接点选导入..."
            value={draft.study_content}
            onChange={(event) => onDraftChange({ study_content: event.target.value })}
          />
        </div>

        <div className="big-card-footer-links">
          <button
            type="button"
            className="btn btn-chip"
            onClick={() => onJumpTab('bagu')}
          >
            从八股清单点选 +
          </button>
          <button
            type="button"
            className="btn btn-chip"
            onClick={() => onJumpTab('projects')}
          >
            记录实习项目进展 +
          </button>
        </div>
      </section>

      {/* Big Card 3: Summary & Big Primary Save Action */}
      <section className="card big-card">
        <div className="section-head">
          <div>
            <span className="big-card-kicker">03 · 复盘总结与保存</span>
            <h2>沉淀卡点与明日计划</h2>
          </div>
          <div className="template-bar">
            {SUMMARY_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="btn-template"
                onClick={() => appendTemplate('summary', tpl.content)}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <textarea
            rows={4}
            placeholder="点击右上角快捷模板一键填入复盘框架，写完点击下方大按钮保存至云端..."
            value={draft.summary}
            onChange={(event) => onDraftChange({ summary: event.target.value })}
          />
        </div>

        {inlineFeedback && (
          <div
            className={`alert ${
              inlineFeedback.type === 'success' ? 'alert-success' : 'alert-error'
            }`}
            role="status"
          >
            {inlineFeedback.text}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary big-save-btn"
          disabled={saving}
        >
          {saving
            ? '正在同步至云端...'
            : isExisting
              ? `更新 ${draft.log_date} 云端打卡记录`
              : `保存 ${draft.log_date} 今日打卡`}
        </button>
      </section>
    </form>
  )
}
