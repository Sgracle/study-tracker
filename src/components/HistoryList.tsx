import { BAGU_TOPIC_BY_KEY, CARL_PROBLEM_BY_KEY } from '../data/curriculum'
import type { DailyLog, DailyLogDraft } from '../types/dailyLog'
import { StudyHeatmap } from './StudyHeatmap'

interface HistoryListProps {
  logs: DailyLog[]
  todayDraft: DailyLogDraft
  activeDate: string
  loading: boolean
  deletingId: string | null
  onSelect: (log: DailyLog) => void
  onSelectDate: (date: string) => void
  onDelete: (log: DailyLog) => Promise<void>
}

export function HistoryList({
  logs,
  todayDraft,
  activeDate,
  loading,
  deletingId,
  onSelect,
  onSelectDate,
  onDelete,
}: HistoryListProps) {
  return (
    <section className="card history-card">
      <div className="section-head">
        <h2>历史记录</h2>
        <span className="muted count-text">{logs.length}</span>
      </div>

      <StudyHeatmap
        logs={logs}
        todayDraft={todayDraft}
        weeks={10}
        onSelectDate={onSelectDate}
      />

      {loading ? (
        <p className="empty-state">加载中...</p>
      ) : logs.length === 0 ? (
        <p className="empty-state">暂无记录</p>
      ) : (
        <ul className="history-list">
          {logs.map((log) => {
            const isSelected = log.log_date === activeDate
            const problemIds = log.solved_problem_ids ?? []
            const topicIds = log.studied_topic_ids ?? []

            return (
              <li
                key={log.id}
                className={`history-item ${isSelected ? 'history-item-active' : ''}`}
              >
                <div className="history-item-head">
                  <div className="history-meta">
                    <span className="history-date">{log.log_date}</span>
                    <span className="badge badge-count">
                      刷题 {log.problems_solved} 题
                    </span>
                    {topicIds.length > 0 && (
                      <span className="badge badge-count">
                        八股 {topicIds.length} 项
                      </span>
                    )}
                  </div>
                  <div className="history-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => onSelect(log)}
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      disabled={deletingId === log.id}
                      onClick={() => onDelete(log)}
                    >
                      {deletingId === log.id ? '删除中...' : '删除'}
                    </button>
                  </div>
                </div>

                {(problemIds.length > 0 || topicIds.length > 0) && (
                  <div className="tag-list">
                    {problemIds.map((key) => {
                      const problem = CARL_PROBLEM_BY_KEY[key]
                      return (
                        <span key={key} className="tag tag-carl">
                          {problem
                            ? `LC ${problem.lcNumber} ${problem.title}`
                            : key}
                        </span>
                      )
                    })}
                    {topicIds.map((key) => {
                      const topic = BAGU_TOPIC_BY_KEY[key]
                      return (
                        <span key={key} className="tag tag-bagu">
                          {topic ? topic.title : key}
                        </span>
                      )
                    })}
                  </div>
                )}

                {log.study_content.trim() && (
                  <div className="history-block">
                    <p className="history-text">{log.study_content}</p>
                  </div>
                )}

                {log.summary.trim() && (
                  <div className="history-block history-summary-block">
                    <p className="history-text">{log.summary}</p>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
