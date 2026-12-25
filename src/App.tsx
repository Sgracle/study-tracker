import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { BaguChecklist } from './components/BaguChecklist'
import { CarlRoadmap } from './components/CarlRoadmap'
import { FlashDrill } from './components/FlashDrill'
import { HistoryList } from './components/HistoryList'
import { LogEditor } from './components/LogEditor'
import { LoginForm } from './components/LoginForm'
import { ProjectsPanel } from './components/ProjectsPanel'
import { StatsBar } from './components/StatsBar'
import type { AlgoProblem, BaguTopic } from './data/curriculum'
import { supabase } from './lib/supabase'
import type {
  DailyLog,
  DailyLogDraft,
  ItemProgressRow,
  ProgressCategory,
  ProgressMap,
  ProgressStatus,
} from './types/dailyLog'
import { formatSupabaseError, getLocalDateString } from './types/dailyLog'
import './App.css'

type ActiveTab = 'daily' | 'flash' | 'carl' | 'bagu' | 'projects'

function createEmptyDraft(date: string): DailyLogDraft {
  return {
    log_date: date,
    study_content: '',
    problems_solved: 0,
    solved_problem_ids: [],
    studied_topic_ids: [],
    summary: '',
  }
}

function logToDraft(log: DailyLog): DailyLogDraft {
  return {
    log_date: log.log_date,
    study_content: log.study_content,
    problems_solved: log.problems_solved,
    solved_problem_ids: log.solved_problem_ids ?? [],
    studied_topic_ids: log.studied_topic_ids ?? [],
    summary: log.summary,
  }
}

function draftsEqual(a: DailyLogDraft, b: DailyLogDraft): boolean {
  return (
    a.log_date === b.log_date &&
    a.study_content === b.study_content &&
    a.problems_solved === b.problems_solved &&
    a.summary === b.summary &&
    a.solved_problem_ids.join(',') === b.solved_problem_ids.join(',') &&
    a.studied_topic_ids.join(',') === b.studied_topic_ids.join(',')
  )
}

interface DashboardProps {
  session: Session
}

function Dashboard({ session }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('daily')
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [progressMap, setProgressMap] = useState<ProgressMap>({})
  const [loadingLogs, setLoadingLogs] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingProgressKey, setUpdatingProgressKey] = useState<string | null>(null)

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [draft, setDraft] = useState<DailyLogDraft>(() =>
    createEmptyDraft(getLocalDateString()),
  )

  useEffect(() => {
    let active = true

    async function loadInitialData() {
      const [logsRes, progressRes] = await Promise.all([
        supabase
          .from('daily_logs')
          .select('*')
          .order('log_date', { ascending: false }),
        supabase.from('item_progress').select('*'),
      ])

      if (!active) return

      if (logsRes.error) {
        setStatusMessage({
          type: 'error',
          text: `读取记录失败：${formatSupabaseError(logsRes.error.message)}`,
        })
        setLoadingLogs(false)
        return
      }

      const rows = ((logsRes.data ?? []) as DailyLog[]).map((item) => ({
        ...item,
        solved_problem_ids: item.solved_problem_ids ?? [],
        studied_topic_ids: item.studied_topic_ids ?? [],
      }))
      setLogs(rows)

      const today = getLocalDateString()
      const todayLog = rows.find((item) => item.log_date === today)
      setDraft(todayLog ? logToDraft(todayLog) : createEmptyDraft(today))

      if (progressRes.error) {
        setStatusMessage({
          type: 'error',
          text: `读取进度表提示：${formatSupabaseError(progressRes.error.message)}`,
        })
      } else {
        const nextMap: ProgressMap = {}
        for (const row of (progressRes.data ?? []) as ItemProgressRow[]) {
          nextMap[row.item_key] = row.status
        }
        setProgressMap(nextMap)
      }

      setLoadingLogs(false)
    }

    void loadInitialData()

    return () => {
      active = false
    }
  }, [session.user.id])

  const existingLogForDraft = logs.find((item) => item.log_date === draft.log_date)
  const baselineDraft = existingLogForDraft
    ? logToDraft(existingLogForDraft)
    : createEmptyDraft(draft.log_date)
  const isDirty = !draftsEqual(draft, baselineDraft)

  function handleDateChange(nextDate: string) {
    setStatusMessage(null)
    const matched = logs.find((item) => item.log_date === nextDate)
    setDraft(matched ? logToDraft(matched) : createEmptyDraft(nextDate))
  }

  function handleDraftChange(patch: Partial<DailyLogDraft>) {
    setDraft((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave() {
    setSaving(true)
    setStatusMessage(null)

    const { data, error } = await supabase
      .from('daily_logs')
      .upsert(
        {
          user_id: session.user.id,
          log_date: draft.log_date,
          study_content: draft.study_content.trim(),
          problems_solved: Math.max(0, draft.problems_solved),
          solved_problem_ids: draft.solved_problem_ids,
          studied_topic_ids: draft.studied_topic_ids,
          summary: draft.summary.trim(),
        },
        { onConflict: 'user_id,log_date' },
      )
      .select()
      .single()

    if (error) {
      setStatusMessage({
        type: 'error',
        text: `保存失败：${formatSupabaseError(error.message)}`,
      })
      setSaving(false)
      return
    }

    const savedRow = data as DailyLog
    const saved: DailyLog = {
      ...savedRow,
      solved_problem_ids: savedRow.solved_problem_ids ?? [],
      studied_topic_ids: savedRow.studied_topic_ids ?? [],
    }

    setLogs((prev) => {
      const next = prev.filter(
        (item) => item.id !== saved.id && item.log_date !== saved.log_date,
      )
      return [...next, saved].sort((a, b) => b.log_date.localeCompare(a.log_date))
    })
    setDraft(logToDraft(saved))
    setStatusMessage({
      type: 'success',
      text: `已成功将 ${saved.log_date} 的记录保存至云端数据库。`,
    })
    setSaving(false)
  }

  async function handleDelete(log: DailyLog) {
    const confirmed = window.confirm(
      `确认删除 ${log.log_date} 的学习记录吗？此操作不可撤销。`,
    )
    if (!confirmed) return

    setDeletingId(log.id)
    setStatusMessage(null)

    const { error } = await supabase.from('daily_logs').delete().eq('id', log.id)

    if (error) {
      setStatusMessage({
        type: 'error',
        text: `删除失败：${formatSupabaseError(error.message)}`,
      })
      setDeletingId(null)
      return
    }

    setLogs((prev) => prev.filter((item) => item.id !== log.id))
    if (draft.log_date === log.log_date) {
      setDraft(createEmptyDraft(log.log_date))
    }
    setStatusMessage({ type: 'success', text: `已删除 ${log.log_date} 的记录。` })
    setDeletingId(null)
  }

  async function updateItemProgress(
    itemKey: string,
    category: ProgressCategory,
    nextStatus: ProgressStatus | null,
  ) {
    setUpdatingProgressKey(itemKey)

    if (nextStatus === null) {
      const { error } = await supabase
        .from('item_progress')
        .delete()
        .eq('user_id', session.user.id)
        .eq('item_key', itemKey)

      if (error) {
        setStatusMessage({
          type: 'error',
          text: `更新进度失败：${formatSupabaseError(error.message)}`,
        })
        setUpdatingProgressKey(null)
        return
      }

      setProgressMap((prev) => {
        const copy = { ...prev }
        delete copy[itemKey]
        return copy
      })
      setUpdatingProgressKey(null)
      return
    }

    const { error } = await supabase.from('item_progress').upsert(
      {
        user_id: session.user.id,
        item_key: itemKey,
        category,
        status: nextStatus,
      },
      { onConflict: 'user_id,item_key' },
    )

    if (error) {
      setStatusMessage({
        type: 'error',
        text: `同步进度失败：${formatSupabaseError(error.message)}`,
      })
      setUpdatingProgressKey(null)
      return
    }

    setProgressMap((prev) => ({ ...prev, [itemKey]: nextStatus }))
    setUpdatingProgressKey(null)
  }

  async function handleAddCarlToDraft(
    sourceLabel: string,
    groupTitle: string,
    problem: AlgoProblem,
  ) {
    if (!progressMap[problem.key]) {
      await updateItemProgress(problem.key, 'carl', 'done')
    }

    setDraft((prev) => {
      if (prev.solved_problem_ids.includes(problem.key)) {
        return prev
      }
      const line = `- [${sourceLabel}·${groupTitle}] LC ${problem.lcNumber}. ${problem.title}（${problem.difficulty}）`
      const nextContent = prev.study_content.trim()
        ? `${prev.study_content.trim()}\n${line}`
        : line

      return {
        ...prev,
        problems_solved: prev.problems_solved + 1,
        solved_problem_ids: [...prev.solved_problem_ids, problem.key],
        study_content: nextContent,
      }
    })
  }

  async function handleAddBaguToDraft(moduleTitle: string, topic: BaguTopic) {
    if (!progressMap[topic.key]) {
      await updateItemProgress(topic.key, 'bagu', 'done')
    }

    setDraft((prev) => {
      if (prev.studied_topic_ids.includes(topic.key)) {
        return prev
      }
      const line = `- [Java八股·${moduleTitle}] ${topic.title}`
      const nextContent = prev.study_content.trim()
        ? `${prev.study_content.trim()}\n${line}`
        : line

      return {
        ...prev,
        studied_topic_ids: [...prev.studied_topic_ids, topic.key],
        study_content: nextContent,
      }
    })
  }

  function handleRemoveProblemTag(key: string) {
    setDraft((prev) => ({
      ...prev,
      solved_problem_ids: prev.solved_problem_ids.filter((id) => id !== key),
      problems_solved: Math.max(0, prev.problems_solved - 1),
    }))
  }

  function handleRemoveTopicTag(key: string) {
    setDraft((prev) => ({
      ...prev,
      studied_topic_ids: prev.studied_topic_ids.filter((id) => id !== key),
    }))
  }

  function handleLogProjectToDaily(
    projectName: string,
    stageLabel: string,
    note: string,
  ) {
    setDraft((prev) => {
      const line = `- [实习项目·${projectName}]（${stageLabel}）${note}`
      const nextContent = prev.study_content.trim()
        ? `${prev.study_content.trim()}\n${line}`
        : line
      return {
        ...prev,
        study_content: nextContent,
      }
    })
  }

  function handleRecordRoundToDaily(
    slashedAlgos: AlgoProblem[],
    slashedBagus: BaguTopic[],
  ) {
    setDraft((prev) => {
      const newAlgoIds: string[] = []
      const newTopicIds: string[] = []
      const appendedLines: string[] = []

      for (const problem of slashedAlgos) {
        if (!prev.solved_problem_ids.includes(problem.key)) {
          newAlgoIds.push(problem.key)
          appendedLines.push(
            `- [速刷已斩·CodeTop] LC ${problem.lcNumber}. ${problem.title}（${problem.difficulty}）`,
          )
        }
      }

      for (const topic of slashedBagus) {
        if (!prev.studied_topic_ids.includes(topic.key)) {
          newTopicIds.push(topic.key)
          appendedLines.push(`- [速刷已斩·Java八股] ${topic.title}`)
        }
      }

      if (appendedLines.length === 0) return prev

      const nextContent = prev.study_content.trim()
        ? `${prev.study_content.trim()}\n${appendedLines.join('\n')}`
        : appendedLines.join('\n')

      return {
        ...prev,
        problems_solved: prev.problems_solved + newAlgoIds.length,
        solved_problem_ids: [...prev.solved_problem_ids, ...newAlgoIds],
        studied_topic_ids: [...prev.studied_topic_ids, ...newTopicIds],
        study_content: nextContent,
      }
    })
  }

  function handleSelectHistory(log: DailyLog) {
    setStatusMessage(null)
    setDraft(logToDraft(log))
    setActiveTab('daily')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleTabChange(nextTab: ActiveTab) {
    setActiveTab(nextTab)
    if (window.innerWidth <= 640) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  const isFlashMode = activeTab === 'flash'

  return (
    <div className={`app-shell ${isFlashMode ? 'app-shell-flash' : ''}`}>
      {!isFlashMode && (
        <>
          <header className="topbar">
            <div>
              <p className="eyebrow">JAVA INTERNSHIP PREP</p>
              <h1>实习备考记录与题单追踪</h1>
            </div>
            <div className="topbar-right">
              <span className="user-email">{session.user.email}</span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSignOut}
              >
                退出登录
              </button>
            </div>
          </header>

          <StatsBar logs={logs} progressMap={progressMap} />
        </>
      )}

      <nav className="main-tabs" aria-label="功能视图切换">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'daily' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('daily')}
        >
          每日记录与历史
          {isDirty && <span className="tab-dot" aria-hidden="true" />}
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'carl' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('carl')}
        >
          CodeTop 高频题单
        </button>
        <button
          type="button"
          className={`tab-btn tab-btn-flash ${activeTab === 'flash' ? 'tab-btn-flash-active' : ''}`}
          onClick={() => handleTabChange('flash')}
        >
          ⚡ 速刷模式
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'bagu' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('bagu')}
        >
          Java 后端八股清单
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'projects' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('projects')}
        >
          实习项目跟进 / 面试复盘
        </button>
      </nav>

      {statusMessage && (
        <div
          className={`alert ${
            statusMessage.type === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role="status"
        >
          {statusMessage.text}
        </div>
      )}

      {isDirty && activeTab !== 'daily' && (
        <div className="unsaved-banner">
          <span>
            <strong>{draft.log_date}</strong> 的打卡草稿有未保存修改（当前刷题{' '}
            <strong>{draft.problems_solved}</strong> 题，八股{' '}
            <strong>{draft.studied_topic_ids.length}</strong> 项）
          </span>
          <div className="unsaved-actions">
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => setActiveTab('daily')}
            >
              去补充复盘总结
            </button>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              {saving ? '保存中...' : '立即保存到云端'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'daily' && (
        <main className="workspace-grid">
          <LogEditor
            draft={draft}
            isExisting={Boolean(existingLogForDraft)}
            isDirty={isDirty}
            saving={saving}
            inlineFeedback={statusMessage}
            onDateChange={handleDateChange}
            onDraftChange={handleDraftChange}
            onRemoveProblemTag={handleRemoveProblemTag}
            onRemoveTopicTag={handleRemoveTopicTag}
            onJumpTab={(tab) => setActiveTab(tab)}
            onSave={handleSave}
          />
          <HistoryList
            logs={logs}
            activeDate={draft.log_date}
            loading={loadingLogs}
            deletingId={deletingId}
            onSelect={handleSelectHistory}
            onDelete={handleDelete}
          />
        </main>
      )}

      {activeTab === 'flash' && (
        <main>
          <FlashDrill
            activeDate={draft.log_date}
            progressMap={progressMap}
            updatingKey={updatingProgressKey}
            onUpdateStatus={updateItemProgress}
            onRecordRoundToDaily={handleRecordRoundToDaily}
          />
        </main>
      )}

      {activeTab === 'carl' && (
        <main>
          <CarlRoadmap
            activeDate={draft.log_date}
            draftProblemIds={draft.solved_problem_ids}
            progressMap={progressMap}
            updatingKey={updatingProgressKey}
            onUpdateStatus={(key, next) => updateItemProgress(key, 'carl', next)}
            onAddProblemToDraft={handleAddCarlToDraft}
          />
        </main>
      )}

      {activeTab === 'bagu' && (
        <main>
          <BaguChecklist
            activeDate={draft.log_date}
            draftTopicIds={draft.studied_topic_ids}
            progressMap={progressMap}
            updatingKey={updatingProgressKey}
            onUpdateStatus={(key, next) => updateItemProgress(key, 'bagu', next)}
            onAddTopicToDraft={handleAddBaguToDraft}
          />
        </main>
      )}

      {activeTab === 'projects' && (
        <main>
          <ProjectsPanel
            userId={session.user.id}
            activeDate={draft.log_date}
            onLogProjectToDaily={handleLogProjectToDaily}
          />
        </main>
      )}

      <nav
        className={`mobile-bottom-nav ${isFlashMode ? 'mobile-bottom-nav-dark' : ''}`}
        aria-label="移动端底部导航"
      >
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'daily' ? 'mobile-nav-btn-active' : ''}`}
          onClick={() => handleTabChange('daily')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
            </svg>
            {isDirty && <span className="mobile-nav-dot" />}
          </span>
          <span>打卡</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'carl' ? 'mobile-nav-btn-active' : ''}`}
          onClick={() => handleTabChange('carl')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
            </svg>
          </span>
          <span>题单</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn mobile-nav-center ${activeTab === 'flash' ? 'mobile-nav-center-active' : ''}`}
          onClick={() => handleTabChange('flash')}
        >
          <span className="mobile-center-orb" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2 3 14h8l-1 8 11-12h-8l0-8Z" />
            </svg>
          </span>
          <span>速刷</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'bagu' ? 'mobile-nav-btn-active' : ''}`}
          onClick={() => handleTabChange('bagu')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </span>
          <span>八股</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'projects' ? 'mobile-nav-btn-active' : ''}`}
          onClick={() => handleTabChange('projects')}
        >
          <span className="mobile-nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Z" />
            </svg>
          </span>
          <span>项目</span>
        </button>
      </nav>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setAuthReady(true)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (!authReady) {
    return (
      <main className="auth-shell">
        <p className="muted">正在恢复登录状态...</p>
      </main>
    )
  }

  if (!session) {
    return <LoginForm />
  }

  return <Dashboard key={session.user.id} session={session} />
}
