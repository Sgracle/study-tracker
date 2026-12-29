import type { FormEvent } from 'react'
import {
  BAGU_TOPIC_BY_KEY,
  CARL_PROBLEM_BY_KEY,
  STUDY_CONTENT_TEMPLATES,
  SUMMARY_TEMPLATES,
} from '../data/curriculum'
import type { DailyLogDraft } from '../types/dailyLog'
import { getLocalDateString } from '../types/dailyLog'
import { ZapIcon } from './Icons'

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
      <section className="card big-card big-card-counter">
        <div className="section-head">
          <h2>刷题计数</h2>
          <div className="badge-group">
            {isDirty && <span className="badge badge-dirty">未保存</span>}
            {isExisting && <span className="badge badge-saved">已同步</span>}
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
              今天
            </button>
          )}
        </div>

        <div className="big-counter-hero">
          <div className="big-counter-display">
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
              +1
            </button>
            <button
              type="button"
              className="delta-btn delta-btn-plus"
              onClick={() => adjustProblems(3)}
            >
              +3
            </button>
            <button
              type="button"
              className="delta-btn delta-btn-plus"
              onClick={() => adjustProblems(5)}
            >
              +5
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
            打开题单
          </button>
          <button
            type="button"
            className="btn btn-chip inline-icon-btn"
            onClick={() => onJumpTab('flash')}
          >
            <ZapIcon />
            <span>速刷</span>
          </button>
        </div>
      </section>

      <section className="card big-card">
        <div className="section-head">
          <h2>学习内容</h2>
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
            placeholder="记录今日八股、算法与项目进度..."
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
            八股清单
          </button>
          <button
            type="button"
            className="btn btn-chip"
            onClick={() => onJumpTab('projects')}
          >
            实习项目
          </button>
        </div>
      </section>

      <section className="card big-card">
        <div className="section-head">
          <h2>复盘总结</h2>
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
            placeholder="卡点、收获与明日计划..."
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
          {saving ? '保存中...' : isExisting ? '更新记录' : '保存打卡'}
        </button>
      </section>
    </form>
  )
}
