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
  onJumpTab: (tab: 'carl' | 'bagu') => void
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
    <section className="card editor-card">
      <div className="section-head">
        <div>
          <h2>每日打卡记录</h2>
          <p className="muted">
            可手动填写，也可从顶部「CodeTop 高频题单」或「Java 八股」清单中一键点选填入。
          </p>
        </div>
        <div className="badge-group">
          {isDirty && <span className="badge badge-dirty">未保存修改</span>}
          <span className={`badge ${isExisting ? 'badge-saved' : 'badge-new'}`}>
            {isExisting ? '已有云端记录' : '新建记录'}
          </span>
        </div>
      </div>

      <div className="quick-pick-bar">
        <span className="quick-pick-label">快捷点选录入：</span>
        <button
          type="button"
          className="btn btn-chip"
          onClick={() => onJumpTab('carl')}
        >
          去 CodeTop / 题单选题 +
        </button>
        <button
          type="button"
          className="btn btn-chip"
          onClick={() => onJumpTab('bagu')}
        >
          去 Java 八股选考点 +
        </button>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="field">
            <div className="field-label-row">
              <span>记录日期</span>
              {draft.log_date !== today && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onDateChange(today)}
                >
                  回到今天
                </button>
              )}
            </div>
            <input
              type="date"
              required
              value={draft.log_date}
              onChange={(event) => onDateChange(event.target.value)}
            />
          </div>

          <div className="field">
            <span>今日刷题数量</span>
            <div className="stepper">
              <button
                type="button"
                className="btn btn-secondary stepper-btn"
                onClick={() => adjustProblems(-1)}
                aria-label="减少一题"
              >
                -1
              </button>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={draft.problems_solved}
                onChange={(event) => {
                  const parsed = Number.parseInt(event.target.value, 10)
                  onDraftChange({
                    problems_solved: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
                  })
                }}
              />
              <button
                type="button"
                className="btn btn-secondary stepper-btn"
                onClick={() => adjustProblems(1)}
                aria-label="增加一题"
              >
                +1
              </button>
            </div>
          </div>
        </div>

        {(draft.solved_problem_ids.length > 0 ||
          draft.studied_topic_ids.length > 0) && (
          <div className="linked-tags-box">
            <span className="history-block-label">当日关联题单与八股考点</span>
            <div className="tag-list">
              {draft.solved_problem_ids.map((key) => {
                const problem = CARL_PROBLEM_BY_KEY[key]
                const label = problem
                  ? `LC ${problem.lcNumber} ${problem.title}`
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
          </div>
        )}

        <div className="field">
          <div className="field-label-row">
            <span>学习内容</span>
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
          <textarea
            rows={6}
            placeholder="点击上方快捷模板或从 CodeTop 题单 / Java 八股清单点选自动填入..."
            value={draft.study_content}
            onChange={(event) => onDraftChange({ study_content: event.target.value })}
          />
        </div>

        <div className="field">
          <div className="field-label-row">
            <span>复盘与总结</span>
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
          <textarea
            rows={5}
            placeholder="点击右上角「+ 标准三段复盘 / 算法错题复盘 / 八股自测复盘」一键插入结构..."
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

        <div className="editor-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? '正在同步至云端...' : isExisting ? '更新云端记录' : '保存到云端'}
          </button>
        </div>
      </form>
    </section>
  )
}
