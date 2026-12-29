import { useState } from 'react'
import { JAVA_BAGU_MODULES } from '../data/curriculum'
import type { BaguTopic } from '../data/curriculum'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'
import { playTickFeedback } from '../utils/feedback'
import type { ResumeRecord } from '../utils/resumeState'
import { ItemNoteInput } from './ItemNoteInput'
import { TermText } from './TermText'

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
                  const entry = progressMap[topic.key]
                  const status = entry?.status ?? null
                  const inDraft = draftTopicIds.includes(topic.key)
                  const busy = updatingKey === topic.key
                  const expanded = isExpanded(topic.key)

                  return (
                    <li
                      key={topic.key}
                      className={`problem-card problem-study-card bagu-study-card ${
                        expanded ? 'problem-card-open' : ''
                      } ${
                        status === 'done'
                          ? 'problem-study-done'
                          : status === 'review'
                            ? 'problem-study-due'
                            : ''
                      }`}
                    >
                      <div className="problem-row-shell">
                        <button
                          type="button"
                          disabled={busy}
                          className={`problem-status-dot ${
                            status === 'done'
                              ? 'dot-done'
                              : status === 'review'
                                ? 'dot-review'
                                : ''
                          }`}
                          aria-label={
                            status === 'done'
                              ? `已掌握 ${topic.title}`
                              : status === 'review'
                                ? `需巩固 ${topic.title}`
                                : `标记已掌握 ${topic.title}`
                          }
                          title={
                            status === 'done'
                              ? '已掌握（点击切为需巩固）'
                              : status === 'review'
                                ? '需巩固（点击清除状态）'
                                : '标记已掌握'
                          }
                          onClick={() => {
                            if (!status) {
                              playTickFeedback()
                              void onUpdateStatus(topic.key, 'done')
                            } else if (status === 'done') {
                              void onUpdateStatus(topic.key, 'review')
                            } else {
                              void onUpdateStatus(topic.key, null)
                            }
                          }}
                        >
                          {status === 'done' ? '✓' : status === 'review' ? '↻' : ''}
                        </button>

                        <button
                          type="button"
                          className="problem-row-trigger bagu-row-trigger"
                          aria-expanded={expanded}
                          onClick={() => toggleExplain(topic)}
                        >
                          <div className="bagu-row-text">
                            <div className="bagu-title-line">
                              <strong className="bagu-title">{topic.title}</strong>
                              {entry?.note && (
                                <span
                                  className="problem-note-dot"
                                  title={entry.note}
                                  aria-label="含个人备忘"
                                />
                              )}
                            </div>
                            <p className="bagu-prompts">{topic.prompts}</p>
                          </div>

                          <span className="problem-expand-cue" aria-hidden="true">
                            {expanded ? '▴' : '▾'}
                          </span>
                        </button>
                      </div>

                      {expanded && (
                        <div className="solution-drawer bagu-drawer">
                          <div className="bagu-drawer-bar">
                            <div className="drawer-util-actions">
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
                                {status === 'review' ? '↻ 需巩固' : '需巩固'}
                              </button>
                              <button
                                type="button"
                                disabled={busy || inDraft}
                                className={`mini-btn ${inDraft ? '' : 'mini-btn-accent'}`}
                                onClick={() => void onAddTopicToDraft(mod.title, topic)}
                              >
                                {inDraft ? '已记入' : '+ 记入打卡'}
                              </button>
                            </div>
                            {topic.source && (
                              <span className="bagu-source-meta">{topic.source}</span>
                            )}
                          </div>

                          <ul className="explain-bullets">
                            {topic.explanation.map((point, index) => (
                              <li key={index}>
                                <TermText text={point} />
                              </li>
                            ))}
                          </ul>

                          <ItemNoteInput
                            key={`${topic.key}:${entry?.note ?? ''}`}
                            initialNote={entry?.note ?? ''}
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
