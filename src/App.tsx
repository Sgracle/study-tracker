import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { BaguChecklist } from './components/BaguChecklist'
import { CarlRoadmap } from './components/CarlRoadmap'
import { FlashDrill } from './components/FlashDrill'
import { ZapIcon } from './components/Icons'
import { HistoryList } from './components/HistoryList'
import { LogEditor } from './components/LogEditor'
import { LoginForm } from './components/LoginForm'
import { PkLeaderboardModal } from './components/PkLeaderboardModal'
import { ProjectsPanel } from './components/ProjectsPanel'
import { ReleaseNoticeModal } from './components/ReleaseNoticeModal'
import { StatsBar } from './components/StatsBar'
import { GlossaryProvider } from './components/TermText'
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
import {
  formatSupabaseError,
  getLocalDateString,
  isTransientNetworkError,
} from './types/dailyLog'
import type { PkLeaderboardEntry } from './types/pk'
import { sortPkEntries } from './types/pk'
import { playCompleteFeedback } from './utils/feedback'
import {
  getCachedProblemIds,
  loadCloudSnapshot,
  prefetchOfflineProblems,
  saveCloudSnapshot,
} from './utils/offlineCache'
import {
  clearResumeRecord,
  loadResumeRecord,
  saveResumeRecord,
} from './utils/resumeState'
import type { ResumeRecord } from './utils/resumeState'
import './App.css'

type ActiveTab = 'daily' | 'flash' | 'carl' | 'bagu' | 'projects'

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

async function retryOnNetworkError<
  T extends { error: { message: string } | null },
>(operation: () => PromiseLike<T>, delayMs = 500): Promise<T> {
  try {
    const first = await operation()
    if (first.error && isTransientNetworkError(first.error.message)) {
      await waitMs(delayMs)
      return await operation()
    }
    return first
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (isTransientNetworkError(msg)) {
      await waitMs(delayMs)
      try {
        return await operation()
      } catch (retryErr) {
        const retryMsg =
          retryErr instanceof Error ? retryErr.message : String(retryErr)
        return { data: null, error: { message: retryMsg } } as unknown as T
      }
    }
    return { data: null, error: { message: msg } } as unknown as T
  }
}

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

function loadLocalNotes(userId: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(`study-tracker:notes:${userId}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, string>
    }
  } catch {
    // Ignore storage read error
  }
  return {}
}

function saveLocalNote(userId: string, itemKey: string, note: string) {
  try {
    const current = loadLocalNotes(userId)
    if (note.trim()) {
      current[itemKey] = note.trim()
    } else {
      delete current[itemKey]
    }
    window.localStorage.setItem(
      `study-tracker:notes:${userId}`,
      JSON.stringify(current),
    )
  } catch {
    // Ignore storage write error
  }
}

interface DashboardProps {
  session: Session
}

function Dashboard({ session }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('carl')
  const [initialSnapshot] = useState(() => loadCloudSnapshot(session.user.id))
  const [logs, setLogs] = useState<DailyLog[]>(() => initialSnapshot?.logs ?? [])
  const [progressMap, setProgressMap] = useState<ProgressMap>(
    () => initialSnapshot?.progressMap ?? {},
  )
  const [loadingLogs, setLoadingLogs] = useState(!initialSnapshot)
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  )
  const [cachedProblemIds, setCachedProblemIds] = useState<string[]>(() =>
    getCachedProblemIds(),
  )
  const [refreshingCache, setRefreshingCache] = useState(false)
  const [resumeRecord, setResumeRecord] = useState<ResumeRecord | null>(() =>
    loadResumeRecord(),
  )
  const [resumeBaguKey, setResumeBaguKey] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingProgressKey, setUpdatingProgressKey] = useState<string | null>(null)

  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [draft, setDraft] = useState<DailyLogDraft>(() => {
    const today = getLocalDateString()
    const cachedToday = initialSnapshot?.logs.find((item) => item.log_date === today)
    return cachedToday ? logToDraft(cachedToday) : createEmptyDraft(today)
  })

  useEffect(() => {
    function onOnline() {
      setIsOffline(false)
    }
    function onOffline() {
      setIsOffline(true)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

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
        if (!initialSnapshot) {
          setStatusMessage({
            type: 'error',
            text: `读取记录失败：${formatSupabaseError(logsRes.error.message)}`,
          })
        }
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

      let resolvedProgress = initialSnapshot?.progressMap ?? {}
      if (progressRes.error) {
        setStatusMessage({
          type: 'error',
          text: `读取进度表提示：${formatSupabaseError(progressRes.error.message)}`,
        })
      } else {
        const localNotes = loadLocalNotes(session.user.id)
        const nextMap: ProgressMap = {}
        for (const row of (progressRes.data ?? []) as ItemProgressRow[]) {
          const cloudNote = typeof row.note === 'string' ? row.note : ''
          const mergedNote = cloudNote || localNotes[row.item_key] || ''
          nextMap[row.item_key] = {
            status: row.status,
            updatedAt: row.updated_at,
            note: mergedNote,
          }
        }
        resolvedProgress = nextMap
        setProgressMap(nextMap)
      }

      saveCloudSnapshot(session.user.id, rows, resolvedProgress)
      setLoadingLogs(false)

      // Quietly pre-cache 10 priority problems for weak-network / offline study
      window.setTimeout(() => {
        if (!active || !navigator.onLine) return
        void prefetchOfflineProblems(resolvedProgress).then((ids) => {
          if (active) setCachedProblemIds(ids)
        })
      }, 1200)
    }

    void loadInitialData()

    return () => {
      active = false
    }
  }, [initialSnapshot, session.user.id])

  useEffect(() => {
    if (!loadingLogs) {
      saveCloudSnapshot(session.user.id, logs, progressMap)
    }
  }, [loadingLogs, logs, progressMap, session.user.id])

  async function handleRefreshOfflineCache() {
    if (refreshingCache) return
    setRefreshingCache(true)
    try {
      const ids = await prefetchOfflineProblems(progressMap, true)
      setCachedProblemIds(ids)
    } finally {
      setRefreshingCache(false)
    }
  }

  const existingLogForDraft = logs.find((item) => item.log_date === draft.log_date)
  const baselineDraft = existingLogForDraft
    ? logToDraft(existingLogForDraft)
    : createEmptyDraft(draft.log_date)
  const isDirty = !draftsEqual(draft, baselineDraft)

  const todayStr = getLocalDateString()
  const todaySavedLog = logs.find((item) => item.log_date === todayStr)
  let todayAlgoFromProgress = 0
  let todayBaguFromProgress = 0
  for (const [key, entry] of Object.entries(progressMap)) {
    if (entry.status !== 'done') continue
    const d = new Date(entry.updatedAt)
    if (!Number.isNaN(d.getTime()) && getLocalDateString(d) === todayStr) {
      if (key.startsWith('carl:')) todayAlgoFromProgress += 1
      else if (key.startsWith('bagu:')) todayBaguFromProgress += 1
    }
  }
  const todayAlgoCount = Math.max(
    draft.log_date === todayStr ? draft.problems_solved : 0,
    todaySavedLog?.problems_solved ?? 0,
    todayAlgoFromProgress,
  )
  const todayBaguCount = Math.max(
    draft.log_date === todayStr ? draft.studied_topic_ids.length : 0,
    todaySavedLog?.studied_topic_ids.length ?? 0,
    todayBaguFromProgress,
  )

  const dailyCompleteRef = useRef(false)
  const dailyCompleteNow = todayAlgoCount >= 3 && todayBaguCount >= 5
  useEffect(() => {
    if (dailyCompleteNow && !dailyCompleteRef.current && !loadingLogs) {
      playCompleteFeedback()
    }
    dailyCompleteRef.current = dailyCompleteNow
  }, [dailyCompleteNow, loadingLogs])

  const [pkOpen, setPkOpen] = useState(false)
  const [pkEntries, setPkEntries] = useState<PkLeaderboardEntry[]>([])
  const [pkLoading, setPkLoading] = useState(false)
  const [pkSetupMissing, setPkSetupMissing] = useState(false)
  const [pkError, setPkError] = useState<string | null>(null)

  const loadPkLeaderboard = useCallback(async () => {
    setPkLoading(true)
    setPkError(null)
    const { data, error } = await retryOnNetworkError(() =>
      supabase.rpc('get_pk_leaderboard', {
        p_today: getLocalDateString(),
      }),
    )
    if (error) {
      const msg = error.message || ''
      if (
        msg.includes('get_pk_leaderboard') &&
        (msg.includes('schema cache') ||
          msg.includes('does not exist') ||
          msg.includes('Could not find the function'))
      ) {
        setPkSetupMissing(true)
      } else {
        setPkError(`加载 PK 榜失败：${formatSupabaseError(msg)}`)
      }
      setPkLoading(false)
      return
    }
    setPkSetupMissing(false)
    setPkEntries((data ?? []) as PkLeaderboardEntry[])
    setPkLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    supabase
      .rpc('get_pk_leaderboard', { p_today: getLocalDateString() })
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          const msg = error.message || ''
          if (
            msg.includes('get_pk_leaderboard') &&
            (msg.includes('schema cache') ||
              msg.includes('does not exist') ||
              msg.includes('Could not find the function'))
          ) {
            setPkSetupMissing(true)
          }
          return
        }
        setPkSetupMissing(false)
        setPkEntries((data ?? []) as PkLeaderboardEntry[])
      })
    return () => {
      active = false
    }
  }, [])

  const pkRankedToday = sortPkEntries(pkEntries, 'today')
  const myPkIndex = pkRankedToday.findIndex((e) => e.user_id === session.user.id)
  const pkRank = myPkIndex >= 0 ? myPkIndex + 1 : null

  function handleOpenPk() {
    setPkOpen(true)
    void loadPkLeaderboard()
  }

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

    const { data, error } = await retryOnNetworkError(() =>
      supabase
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
        .single(),
    )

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

    const { error } = await retryOnNetworkError(() =>
      supabase.from('daily_logs').delete().eq('id', log.id),
    )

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
    setStatusMessage(null)

    if (nextStatus === null) {
      const { error } = await retryOnNetworkError(() =>
        supabase
          .from('item_progress')
          .delete()
          .eq('user_id', session.user.id)
          .eq('item_key', itemKey),
      )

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

    const nowIso = new Date().toISOString()
    const existingNote = progressMap[itemKey]?.note ?? ''
    const { error } = await retryOnNetworkError(() =>
      supabase.from('item_progress').upsert(
        {
          user_id: session.user.id,
          item_key: itemKey,
          category,
          status: nextStatus,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,item_key' },
      ),
    )

    if (error) {
      setStatusMessage({
        type: 'error',
        text: `同步进度失败：${formatSupabaseError(error.message)}`,
      })
      setUpdatingProgressKey(null)
      return
    }

    setProgressMap((prev) => ({
      ...prev,
      [itemKey]: { status: nextStatus, updatedAt: nowIso, note: existingNote },
    }))
    setUpdatingProgressKey(null)
  }

  async function handleSaveItemNote(
    itemKey: string,
    category: ProgressCategory,
    nextNote: string,
  ) {
    const trimmed = nextNote.trim()
    saveLocalNote(session.user.id, itemKey, trimmed)

    const existing = progressMap[itemKey]
    const targetStatus: ProgressStatus = existing?.status ?? 'review'
    const nowIso = existing?.updatedAt ?? new Date().toISOString()

    setProgressMap((prev) => ({
      ...prev,
      [itemKey]: {
        status: targetStatus,
        updatedAt: nowIso,
        note: trimmed,
      },
    }))

    const { error } = await retryOnNetworkError(() =>
      supabase.from('item_progress').upsert(
        {
          user_id: session.user.id,
          item_key: itemKey,
          category,
          status: targetStatus,
          note: trimmed,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,item_key' },
      ),
    )

    if (error && !error.message.includes('note')) {
      setStatusMessage({
        type: 'error',
        text: `保存备忘失败：${formatSupabaseError(error.message)}`,
      })
    }
  }

  async function handleProblemStatusChange(
    problem: AlgoProblem,
    nextStatus: ProgressStatus | null,
  ) {
    await updateItemProgress(problem.key, 'carl', nextStatus)

    if (nextStatus === 'done') {
      setDraft((prev) => {
        if (prev.solved_problem_ids.includes(problem.key)) {
          return prev
        }
        const label =
          problem.lcNumber === 'offer22'
            ? problem.title
            : `LC ${problem.lcNumber}. ${problem.title}`
        const line = `- [算法] ${label}`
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
    slashedBagus: BaguTopic[],
    solvedAlgo?: AlgoProblem,
  ) {
    setDraft((prev) => {
      const newTopicIds: string[] = []
      const appendedLines: string[] = []
      const newProblemIds: string[] = []
      let addedAlgoCount = 0

      if (solvedAlgo && !prev.solved_problem_ids.includes(solvedAlgo.key)) {
        newProblemIds.push(solvedAlgo.key)
        addedAlgoCount = 1
        const label =
          solvedAlgo.lcNumber === 'offer22'
            ? solvedAlgo.title
            : `LC ${solvedAlgo.lcNumber}. ${solvedAlgo.title}`
        appendedLines.push(`- [模拟一面·算法] ${label}`)
      }

      for (const topic of slashedBagus) {
        if (!prev.studied_topic_ids.includes(topic.key)) {
          newTopicIds.push(topic.key)
          appendedLines.push(`- [八股速刷已斩] ${topic.title}`)
        }
      }

      if (appendedLines.length === 0) return prev

      const nextContent = prev.study_content.trim()
        ? `${prev.study_content.trim()}\n${appendedLines.join('\n')}`
        : appendedLines.join('\n')

      return {
        ...prev,
        problems_solved: prev.problems_solved + addedAlgoCount,
        solved_problem_ids: [...prev.solved_problem_ids, ...newProblemIds],
        studied_topic_ids: [...prev.studied_topic_ids, ...newTopicIds],
        study_content: nextContent,
      }
    })
  }

  const handleRecordResume = useCallback(
    (record: Omit<ResumeRecord, 'updatedAt'>) => {
      saveResumeRecord(record)
      setResumeRecord({ ...record, updatedAt: Date.now() })
    },
    [],
  )

  const handleDismissResume = useCallback(() => {
    clearResumeRecord()
    setResumeRecord(null)
  }, [])

  const handleResumeBagu = useCallback((topicKey: string) => {
    setResumeBaguKey(topicKey)
    setActiveTab('bagu')
  }, [])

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
    <GlossaryProvider>
      <div className={`app-shell ${isFlashMode ? 'app-shell-flash' : ''}`}>
      {!isFlashMode && (
        <>
          <header className="topbar desktop-only-topbar">
            <h1>实习备考</h1>
            <div className="topbar-right">
              <span className="user-email">{session.user.email}</span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSignOut}
              >
                退出
              </button>
            </div>
          </header>

          <StatsBar
            logs={logs}
            todayDraft={draft}
            isDirty={isDirty}
            saving={saving}
            progressMap={progressMap}
            todayAlgoCount={todayAlgoCount}
            todayBaguCount={todayBaguCount}
            isOffline={isOffline}
            cachedProblemCount={cachedProblemIds.length}
            refreshingCache={refreshingCache}
            userEmail={session.user.email ?? ''}
            pkRank={pkRank}
            pkTotal={pkEntries.length}
            onOpenPk={handleOpenPk}
            onRefreshOfflineCache={handleRefreshOfflineCache}
            onSaveDaily={handleSave}
            onSignOut={handleSignOut}
          />
        </>
      )}

      <nav className="main-tabs" aria-label="功能视图切换">
        <button
          type="button"
          aria-current={activeTab === 'carl' ? 'page' : undefined}
          className={`tab-btn ${activeTab === 'carl' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('carl')}
        >
          题单
        </button>
        <button
          type="button"
          aria-current={activeTab === 'bagu' ? 'page' : undefined}
          className={`tab-btn ${activeTab === 'bagu' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('bagu')}
        >
          八股
        </button>
        <button
          type="button"
          aria-current={activeTab === 'flash' ? 'page' : undefined}
          className={`tab-btn tab-btn-flash inline-icon-btn ${activeTab === 'flash' ? 'tab-btn-flash-active' : ''}`}
          onClick={() => handleTabChange('flash')}
        >
          <ZapIcon />
          <span>速刷</span>
        </button>
        <button
          type="button"
          aria-current={activeTab === 'daily' ? 'page' : undefined}
          className={`tab-btn ${activeTab === 'daily' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('daily')}
        >
          打卡
          {isDirty && <span className="tab-dot" aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-current={activeTab === 'projects' ? 'page' : undefined}
          className={`tab-btn ${activeTab === 'projects' ? 'tab-btn-active' : ''}`}
          onClick={() => handleTabChange('projects')}
        >
          项目
        </button>
      </nav>

      {statusMessage && (
        <div
          className={`alert alert-dismissible ${
            statusMessage.type === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role="status"
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            className="alert-close-btn"
            aria-label="关闭提示"
            onClick={() => setStatusMessage(null)}
          >
            ×
          </button>
        </div>
      )}

      {isDirty && activeTab !== 'daily' && (
        <div className="unsaved-banner">
          <span>
            <strong>{draft.log_date}</strong> 有未保存更改（刷题{' '}
            <strong>{draft.problems_solved}</strong> · 八股{' '}
            <strong>{draft.studied_topic_ids.length}</strong>）
          </span>
          <div className="unsaved-actions">
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => setActiveTab('daily')}
            >
              编辑
            </button>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'daily' && (
        <main key="daily" className="workspace-grid view-enter">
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
            onJumpTab={(tab) => handleTabChange(tab)}
            onSave={handleSave}
          />
          <HistoryList
            logs={logs}
            todayDraft={draft}
            activeDate={draft.log_date}
            loading={loadingLogs}
            deletingId={deletingId}
            onSelect={handleSelectHistory}
            onSelectDate={handleDateChange}
            onDelete={handleDelete}
          />
        </main>
      )}

      {activeTab === 'flash' && (
        <main key="flash" className="view-enter">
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
        <main key="carl" className="view-enter">
          <CarlRoadmap
            progressMap={progressMap}
            updatingKey={updatingProgressKey}
            todaySolvedIds={draft.solved_problem_ids}
            isDirty={isDirty}
            savingDaily={saving}
            isOffline={isOffline}
            cachedProblemIds={cachedProblemIds}
            resumeRecord={resumeRecord}
            onProblemCached={() => setCachedProblemIds(getCachedProblemIds())}
            onUpdateProblemStatus={handleProblemStatusChange}
            onSaveNote={(key, note) => handleSaveItemNote(key, 'carl', note)}
            onSaveDaily={handleSave}
            onRecordResume={handleRecordResume}
            onDismissResume={handleDismissResume}
            onResumeBagu={handleResumeBagu}
            onJumpFlash={() => handleTabChange('flash')}
          />
        </main>
      )}

      {activeTab === 'bagu' && (
        <main key="bagu" className="view-enter">
          <BaguChecklist
            key={resumeBaguKey ?? 'bagu-default'}
            draftTopicIds={draft.studied_topic_ids}
            progressMap={progressMap}
            updatingKey={updatingProgressKey}
            initialExpandKey={resumeBaguKey}
            onUpdateStatus={(key, next) => updateItemProgress(key, 'bagu', next)}
            onAddTopicToDraft={handleAddBaguToDraft}
            onSaveNote={(key, note) => handleSaveItemNote(key, 'bagu', note)}
            onRecordResume={handleRecordResume}
          />
        </main>
      )}

      {activeTab === 'projects' && (
        <main key="projects" className="view-enter">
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
          aria-current={activeTab === 'carl' ? 'page' : undefined}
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
          aria-current={activeTab === 'bagu' ? 'page' : undefined}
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
          aria-current={activeTab === 'flash' ? 'page' : undefined}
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
          aria-current={activeTab === 'daily' ? 'page' : undefined}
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
          aria-current={activeTab === 'projects' ? 'page' : undefined}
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
      <PkLeaderboardModal
        open={pkOpen}
        userId={session.user.id}
        entries={pkEntries}
        loading={pkLoading}
        setupMissing={pkSetupMissing}
        errorText={pkError}
        onClose={() => setPkOpen(false)}
        onRefresh={loadPkLeaderboard}
      />
      <ReleaseNoticeModal />
    </div>
    </GlossaryProvider>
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
