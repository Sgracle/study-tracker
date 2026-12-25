import { useState } from 'react'
import { JAVA_BAGU_MODULES } from '../data/curriculum'
import type { BaguTopic } from '../data/curriculum'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'
import { playTickFeedback } from '../utils/feedback'
import type { ResumeRecord } from '../utils/resumeState'
import { ItemNoteInput } from './ItemNoteInput'

interface BaguChecklistProps {
  draftTopicIds: string[]
  progressMap: ProgressMap
  updatingKey: string | null
  initialExpandKey?: string | null
  onUpdateStatus: (itemKey: string, nextStatus: ProgressStatus | null) => Promise<void>
  onAddTopicToDraft: (moduleTitle: string, topic: BaguTopic) => Promise<void>
  onSaveNote: (itemKey: string, note: string) => Promise<void>
  onRecordResume: (record: Omit<ResumeRecord, 'updatedAt'>) => void
}

type StatusFilter = 'all' | 'todo' | 'done' | 'review'

export function BaguChecklist({
  draftTopicIds,
  progressMap,
  updatingKey,
  initialExpandKey,
  onUpdateStatus,
  onAddTopicToDraft,
  onSaveNote,
  onRecordResume,
}: BaguChecklistProps) {
  const [selectedModule, setSelectedModule] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>(() =>
    initialExpandKey ? { [initialExpandKey]: true } : {},
  )
  const [expandAll, setExpandAll] = useState(false)

  const visibleModules = JAVA_BAGU_MODULES.filter(
    (mod) => selectedModule === 'all' || mod.id === selectedModule,
  )

  function isExpanded(key: string): boolean {
    return expandAll || Boolean(expandedKeys[key])
  }

  function toggleExplain(topic: BaguTopic) {
    const currentlyOpen = isExpanded(topic.key)
    if (!currentlyOpen) {
      onRecordResume({
        kind: 'bagu',
        key: topic.key,
        title: topic.title,
      })
    }
    if (expandAll) {
      setExpandAll(false)
      setExpandedKeys({ [topic.key]: false })
      return
    }
    setExpandedKeys((prev) => ({ ...prev, [topic.key]: !prev[topic.key] }))
  }

  function handleToggleExpandAll() {
    setExpandAll((prev) => !prev)
    setExpandedKeys({})
  }

  return (
    <section className="card curriculum-card">
      <div className="section-head">
        <h2>八股</h2>
        <button
          type="button"
          className="mini-btn"
          onClick={handleToggleExpandAll}
        >
          {expandAll ? '全部收起' : '全部展开'}
        </button>
      </div>

      <div className="filter-toolbar">
        <div className="chapter-pills" role="tablist" aria-label="Java 八股模块">
          <button
            type="button"
            className={`pill ${selectedModule === 'all' ? 'pill-active' : ''}`}
            onClick={() => setSelectedModule('all')}
          >
            全部
          </button>
          {JAVA_BAGU_MODULES.map((mod) => {
            const mastered = mod.topics.filter(
              (t) => progressMap[t.key]?.status === 'done',
            ).length
            const pct =
              mod.topics.length > 0
                ? Math.round((mastered / mod.topics.length) * 100)
                : 0
            return (
              <button
                key={mod.id}
                type="button"
                className={`pill pill-meter ${selectedModule === mod.id ? 'pill-active' : ''} ${pct === 100 ? 'pill-meter-full' : ''}`}
                onClick={() => setSelectedModule(mod.id)}
              >
                <span>
                  {mod.title} ({mastered}/{mod.topics.length})
                </span>
                {pct > 0 && (
                  <span
                    className="pill-meter-bar"
                    style={{ width: `${pct}%` }}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="filter-row">
          <div className="segmented">
            {(
              [
                ['all', '全部'],
                ['todo', '未学'],
                ['done', '已掌握'],
                ['review', '需巩固'],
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
        </div>
      </div>

      <div className="chapter-groups">
        {visibleModules.map((mod) => {
          const filteredTopics = mod.topics.filter((topic) => {
            const status = progressMap[topic.key]?.status ?? null
            if (statusFilter === 'todo' && status !== null) return false
            if (statusFilter === 'done' && status !== 'done') return false
            if (statusFilter === 'review' && status !== 'review') return false
            return true
          })

          if (filteredTopics.length === 0) return null

          const masteredInMod = mod.topics.filter(
            (t) => progressMap[t.key]?.status === 'done',
          ).length

          return (
            <div key={mod.id} className="chapter-block">
              <div className="chapter-header">
                <h3>{mod.title}</h3>
                <span className="muted">
                  {masteredInMod}/{mod.topics.length}
                </span>
              </div>

              <ul className="bagu-list">
                {filteredTopics.map((topic) => {
                  const status = progressMap[topic.key]?.status ?? null
                  const inDraft = draftTopicIds.includes(topic.key)
                  const busy = updatingKey === topic.key
                  const expanded = isExpanded(topic.key)

                  return (
                    <li
                      key={topic.key}
                      className={`bagu-card ${
                        status === 'done'
                          ? 'problem-row-done'
                          : status === 'review'
                            ? 'problem-row-review'
                            : ''
                      }`}
                    >
                      <div className="bagu-top-row">
                        <div className="bagu-main">
                          <div className="badge-group">
                            <strong className="bagu-title">{topic.title}</strong>
                            {topic.source && (
                              <span className="badge badge-count">{topic.source}</span>
                            )}
                          </div>
                          <p className="bagu-prompts">{topic.prompts}</p>
                        </div>

                        <div className="problem-controls">
                          <button
                            type="button"
                            className={`mini-btn ${
                              expanded ? 'mini-btn-explain-open' : ''
                            }`}
                            onClick={() => toggleExplain(topic)}
                          >
                            {expanded ? '收起' : '讲解'}
                          </button>

                          <div className="status-toggles">
                            <button
                              type="button"
                              disabled={busy}
                              className={`mini-btn ${
                                status === 'done' ? 'mini-btn-done' : ''
                              }`}
                              onClick={() => {
                                const next = status === 'done' ? null : 'done'
                                if (next === 'done') playTickFeedback()
                                void onUpdateStatus(topic.key, next)
                              }}
                            >
                              {status === 'done' ? '✓ 已掌握' : '已掌握'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              className={`mini-btn ${
                                status === 'review' ? 'mini-btn-review' : ''
                              }`}
                              onClick={() =>
                                void onUpdateStatus(
                                  topic.key,
                                  status === 'review' ? null : 'review',
                                )
                              }
                            >
                              {status === 'review' ? '★ 需巩固' : '需巩固'}
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={busy || inDraft}
                            className={`btn ${
                              inDraft ? 'btn-secondary' : 'btn-primary'
                            } btn-compact`}
                            onClick={() => void onAddTopicToDraft(mod.title, topic)}
                          >
                            {inDraft ? '已记入' : '+ 记入'}
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="explain-box">
                          <ul className="explain-bullets">
                            {topic.explanation.map((point, index) => (
                              <li key={index}>{point}</li>
                            ))}
                          </ul>
                          <ItemNoteInput
                            key={`${topic.key}:${progressMap[topic.key]?.note ?? ''}`}
                            initialNote={progressMap[topic.key]?.note ?? ''}
                            onSaveNote={(note) => onSaveNote(topic.key, note)}
                          />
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
