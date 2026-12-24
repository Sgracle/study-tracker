import { useState } from 'react'
import { JAVA_BAGU_MODULES } from '../data/curriculum'
import type { BaguTopic } from '../data/curriculum'
import type { ProgressMap, ProgressStatus } from '../types/dailyLog'

interface BaguChecklistProps {
  activeDate: string
  draftTopicIds: string[]
  progressMap: ProgressMap
  updatingKey: string | null
  onUpdateStatus: (itemKey: string, nextStatus: ProgressStatus | null) => Promise<void>
  onAddTopicToDraft: (moduleTitle: string, topic: BaguTopic) => Promise<void>
}

type StatusFilter = 'all' | 'todo' | 'done' | 'review'

export function BaguChecklist({
  activeDate,
  draftTopicIds,
  progressMap,
  updatingKey,
  onUpdateStatus,
  onAddTopicToDraft,
}: BaguChecklistProps) {
  const [selectedModule, setSelectedModule] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const visibleModules = JAVA_BAGU_MODULES.filter(
    (mod) => selectedModule === 'all' || mod.id === selectedModule,
  )

  return (
    <section className="card curriculum-card">
      <div className="section-head">
        <div>
          <h2>Java 后端实习高频八股清单</h2>
          <p className="muted">
            每个专题附带面试高频追问自测点；点击「+ 填入 {activeDate} 学习」可同步标记进度并写入当日学习内容。
          </p>
        </div>
      </div>

      <div className="filter-toolbar">
        <div className="chapter-pills" role="tablist" aria-label="Java 八股模块">
          <button
            type="button"
            className={`pill ${selectedModule === 'all' ? 'pill-active' : ''}`}
            onClick={() => setSelectedModule('all')}
          >
            全部模块
          </button>
          {JAVA_BAGU_MODULES.map((mod) => {
            const mastered = mod.topics.filter(
              (t) => progressMap[t.key] === 'done',
            ).length
            return (
              <button
                key={mod.id}
                type="button"
                className={`pill ${selectedModule === mod.id ? 'pill-active' : ''}`}
                onClick={() => setSelectedModule(mod.id)}
              >
                {mod.title} ({mastered}/{mod.topics.length})
              </button>
            )
          })}
        </div>

        <div className="segmented">
          {(
            [
              ['all', '全部专题'],
              ['todo', '未复习'],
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

      <div className="chapter-groups">
        {visibleModules.map((mod) => {
          const filteredTopics = mod.topics.filter((topic) => {
            const status = progressMap[topic.key] ?? null
            if (statusFilter === 'todo' && status !== null) return false
            if (statusFilter === 'done' && status !== 'done') return false
            if (statusFilter === 'review' && status !== 'review') return false
            return true
          })

          if (filteredTopics.length === 0) return null

          const masteredInMod = mod.topics.filter(
            (t) => progressMap[t.key] === 'done',
          ).length

          return (
            <div key={mod.id} className="chapter-block">
              <div className="chapter-header">
                <h3>{mod.title}</h3>
                <span className="muted">
                  已掌握 {masteredInMod} / {mod.topics.length}
                </span>
              </div>

              <ul className="bagu-list">
                {filteredTopics.map((topic) => {
                  const status = progressMap[topic.key] ?? null
                  const inDraft = draftTopicIds.includes(topic.key)
                  const busy = updatingKey === topic.key

                  return (
                    <li
                      key={topic.key}
                      className={`bagu-item ${
                        status === 'done'
                          ? 'problem-row-done'
                          : status === 'review'
                            ? 'problem-row-review'
                            : ''
                      }`}
                    >
                      <div className="bagu-main">
                        <strong className="bagu-title">{topic.title}</strong>
                        <p className="bagu-prompts">自测追问：{topic.prompts}</p>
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
                                topic.key,
                                status === 'done' ? null : 'done',
                              )
                            }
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
                          {inDraft ? '已在当日记录' : `+ 填入 ${activeDate} 学习`}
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
