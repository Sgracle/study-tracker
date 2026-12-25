import { useCallback, useEffect, useState } from 'react'
import { INTERVIEW_QA_SNIPPET, PROJECT_TEMPLATES } from '../data/projectTemplates'
import { supabase } from '../lib/supabase'
import type {
  ProjectMilestone,
  ProjectStage,
  StudyProject,
  StudyProjectDraft,
} from '../types/project'
import { PROJECT_STAGE_LABELS, PROJECTS_TABLE_SQL } from '../types/project'

interface ProjectsPanelProps {
  userId: string
  activeDate: string
  onLogProjectToDaily: (projectName: string, stageLabel: string, note: string) => void
}

type ProjectSubTab = 'overview' | 'architecture' | 'interview'

function normalizeMilestones(raw: unknown): ProjectMilestone[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `m-${idx}`,
      text: typeof item.text === 'string' ? item.text : '',
      done: Boolean(item.done),
    }))
}

function projectToDraft(project: StudyProject): StudyProjectDraft {
  return {
    name: project.name,
    tech_stack: project.tech_stack,
    stage: project.stage,
    repo_url: project.repo_url,
    pitch: project.pitch,
    architecture_notes: project.architecture_notes,
    highlights: project.highlights,
    interview_qa: project.interview_qa,
    milestones: normalizeMilestones(project.milestones),
  }
}

export function ProjectsPanel({
  userId,
  activeDate,
  onLogProjectToDaily,
}: ProjectsPanelProps) {
  const [projects, setProjects] = useState<StudyProject[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<StudyProjectDraft | null>(null)
  const [subTab, setSubTab] = useState<ProjectSubTab>('overview')

  const [loading, setLoading] = useState(true)
  const [tableMissing, setTableMissing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [newMilestoneText, setNewMilestoneText] = useState('')
  const [copiedSql, setCopiedSql] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const applyLoadedRows = useCallback((rows: StudyProject[]) => {
    setProjects(rows)
    if (rows.length > 0) {
      setSelectedId((prev) => {
        const stillExists = prev && rows.some((item) => item.id === prev)
        const target = stillExists
          ? rows.find((item) => item.id === prev)!
          : rows[0]
        setDraft(projectToDraft(target))
        return target.id
      })
    } else {
      setSelectedId(null)
      setDraft(null)
    }
  }, [])

  const fetchProjectsFromCloud = useCallback(async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) {
      return { rows: null as StudyProject[] | null, errorMessage: error.message }
    }

    const rows = ((data ?? []) as StudyProject[]).map((row) => ({
      ...row,
      milestones: normalizeMilestones(row.milestones),
    }))
    return { rows, errorMessage: null as string | null }
  }, [])

  const loadProjects = useCallback(async () => {
    setLoading(true)
    setFeedback(null)

    const { rows, errorMessage } = await fetchProjectsFromCloud()
    if (errorMessage) {
      if (
        errorMessage.includes('projects') &&
        (errorMessage.includes('schema cache') ||
          errorMessage.includes('does not exist') ||
          errorMessage.includes('permission denied'))
      ) {
        setTableMissing(true)
      } else {
        setFeedback({ type: 'error', text: `加载项目列表失败：${errorMessage}` })
      }
      setLoading(false)
      return
    }

    setTableMissing(false)
    applyLoadedRows(rows ?? [])
    setLoading(false)
  }, [applyLoadedRows, fetchProjectsFromCloud])

  useEffect(() => {
    let active = true

    fetchProjectsFromCloud().then(({ rows, errorMessage }) => {
      if (!active) return
      if (errorMessage) {
        if (
          errorMessage.includes('projects') &&
          (errorMessage.includes('schema cache') ||
            errorMessage.includes('does not exist') ||
            errorMessage.includes('permission denied'))
        ) {
          setTableMissing(true)
        } else {
          setFeedback({ type: 'error', text: `加载项目列表失败：${errorMessage}` })
        }
        setLoading(false)
        return
      }

      setTableMissing(false)
      applyLoadedRows(rows ?? [])
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [applyLoadedRows, fetchProjectsFromCloud])

  const selectedProject = projects.find((item) => item.id === selectedId) ?? null
  const isDirty = Boolean(
    selectedProject &&
      draft &&
      JSON.stringify(draft) !== JSON.stringify(projectToDraft(selectedProject)),
  )

  function handleSelectProject(project: StudyProject) {
    setFeedback(null)
    setSelectedId(project.id)
    setDraft(projectToDraft(project))
  }

  async function handleCreateFromTemplate(templateDraft: StudyProjectDraft) {
    setCreating(true)
    setFeedback(null)

    const { data, error } = await supabase
      .from('projects')
      .insert({
        user_id: userId,
        ...templateDraft,
      })
      .select()
      .single()

    if (error) {
      setFeedback({ type: 'error', text: `创建项目失败：${error.message}` })
      setCreating(false)
      return
    }

    const created = data as StudyProject
    const normalized: StudyProject = {
      ...created,
      milestones: normalizeMilestones(created.milestones),
    }

    setProjects((prev) => [normalized, ...prev])
    setSelectedId(normalized.id)
    setDraft(projectToDraft(normalized))
    setSubTab('overview')
    setShowTemplates(false)
    setFeedback({
      type: 'success',
      text: `已创建项目「${normalized.name}」，可按实际进展修改并保存。`,
    })
    setCreating(false)
  }

  async function handleSaveProject() {
    if (!selectedProject || !draft) return
    const trimmedName = draft.name.trim()
    if (!trimmedName) {
      setFeedback({ type: 'error', text: '项目名称不能为空。' })
      return
    }

    setSaving(true)
    setFeedback(null)

    const { data, error } = await supabase
      .from('projects')
      .update({
        name: trimmedName,
        tech_stack: draft.tech_stack.trim(),
        stage: draft.stage,
        repo_url: draft.repo_url.trim(),
        pitch: draft.pitch,
        architecture_notes: draft.architecture_notes,
        highlights: draft.highlights,
        interview_qa: draft.interview_qa,
        milestones: draft.milestones,
      })
      .eq('id', selectedProject.id)
      .select()
      .single()

    if (error) {
      setFeedback({ type: 'error', text: `保存项目失败：${error.message}` })
      setSaving(false)
      return
    }

    const updatedRow = data as StudyProject
    const updated: StudyProject = {
      ...updatedRow,
      milestones: normalizeMilestones(updatedRow.milestones),
    }

    setProjects((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    )
    setDraft(projectToDraft(updated))
    setFeedback({ type: 'success', text: `已将「${updated.name}」同步至云端。` })
    setSaving(false)
  }

  async function handleDeleteProject() {
    if (!selectedProject) return
    const confirmed = window.confirm(
      `确认删除项目「${selectedProject.name}」及其所有复盘笔记吗？此操作不可撤销。`,
    )
    if (!confirmed) return

    setDeleting(true)
    setFeedback(null)

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', selectedProject.id)

    if (error) {
      setFeedback({ type: 'error', text: `删除失败：${error.message}` })
      setDeleting(false)
      return
    }

    const remaining = projects.filter((item) => item.id !== selectedProject.id)
    setProjects(remaining)
    if (remaining.length > 0) {
      setSelectedId(remaining[0].id)
      setDraft(projectToDraft(remaining[0]))
    } else {
      setSelectedId(null)
      setDraft(null)
    }
    setFeedback({ type: 'success', text: `已删除项目「${selectedProject.name}」。` })
    setDeleting(false)
  }

  function handleAddMilestone() {
    if (!draft) return
    const text = newMilestoneText.trim()
    if (!text) return
    const nextItem: ProjectMilestone = {
      id: `m-${Date.now()}`,
      text,
      done: false,
    }
    setDraft({
      ...draft,
      milestones: [...draft.milestones, nextItem],
    })
    setNewMilestoneText('')
  }

  function handleToggleMilestone(id: string) {
    if (!draft) return
    setDraft({
      ...draft,
      milestones: draft.milestones.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    })
  }

  function handleRemoveMilestone(id: string) {
    if (!draft) return
    setDraft({
      ...draft,
      milestones: draft.milestones.filter((item) => item.id !== id),
    })
  }

  function handleAppendQaSnippet() {
    if (!draft) return
    const current = draft.interview_qa.trim()
    setDraft({
      ...draft,
      interview_qa: current
        ? `${current}\n\n${INTERVIEW_QA_SNIPPET}`
        : INTERVIEW_QA_SNIPPET,
    })
  }

  function handlePushToDailyLog() {
    if (!draft) return
    const doneCount = draft.milestones.filter((m) => m.done).length
    const progressNote =
      draft.milestones.length > 0
        ? `里程碑进度 ${doneCount}/${draft.milestones.length}`
        : '持续跟进中'
    onLogProjectToDaily(
      draft.name || '实习项目',
      PROJECT_STAGE_LABELS[draft.stage],
      progressNote,
    )
    setFeedback({
      type: 'success',
      text: `已将「${draft.name}」的跟进记录加入 ${activeDate} 的今日草稿，请点击顶部「立即保存到云端」落库。`,
    })
  }

  async function handleCopySql() {
    try {
      await navigator.clipboard.writeText(PROJECTS_TABLE_SQL)
      setCopiedSql(true)
      window.setTimeout(() => setCopiedSql(false), 1800)
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  }

  if (tableMissing) {
    return (
      <section className="card curriculum-card">
        <div className="section-head">
          <div>
            <h2>实习项目跟进 / 面试话术复盘（首次启用需建表）</h2>
            <p className="muted">
              云端数据库尚未创建 <code>public.projects</code> 表。请复制下方 SQL 至 Supabase SQL Editor 执行一次，即可开启多端同步的项目管理与面试复盘工作台。
            </p>
          </div>
          <div className="project-header-actions">
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={() => void handleCopySql()}
            >
              {copiedSql ? '已复制 SQL ✓' : '一键复制建表 SQL'}
            </button>
            <a
              href="https://supabase.com/dashboard/project/kdhaxjnferqoprwbflee/sql/new"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-compact"
            >
              打开 Supabase SQL Editor ↗
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => void loadProjects()}
            >
              已执行，重新加载
            </button>
          </div>
        </div>

        <pre className="code-block">
          <code>{PROJECTS_TABLE_SQL}</code>
        </pre>
      </section>
    )
  }

  const completedMilestones = draft
    ? draft.milestones.filter((item) => item.done).length
    : 0
  const totalMilestones = draft ? draft.milestones.length : 0
  const completionPct =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0

  return (
    <section className="projects-layout">
      <aside className="card projects-sidebar">
        <div className="section-head">
          <div>
            <h2>我的实习项目</h2>
            <p className="muted">同步追踪开发进度与面试答辩话术。</p>
          </div>
          {projects.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => setShowTemplates((prev) => !prev)}
            >
              {showTemplates ? '收起模板' : '+ 新建项目'}
            </button>
          )}
        </div>

        {(projects.length === 0 || showTemplates) && (
          <div className="template-create-list">
            {PROJECT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                disabled={creating}
                className="template-create-btn"
                onClick={() => void handleCreateFromTemplate(tpl.draft)}
              >
                <strong>+ {tpl.label}</strong>
                <span>{tpl.description}</span>
              </button>
            ))}
          </div>
        )}

        <div className="project-list-wrap">
          <span className="history-block-label">
            已创建项目（{projects.length}）
          </span>
          {loading ? (
            <p className="empty-state">正在加载项目列表...</p>
          ) : projects.length === 0 ? (
            <p className="empty-state">
              暂无项目，点击上方任一模板即可创建你的第一个简历项目工作台。
            </p>
          ) : (
            <ul className="project-nav-list">
              {projects.map((project) => {
                const done = project.milestones.filter((m) => m.done).length
                const total = project.milestones.length
                const active = project.id === selectedId
                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      className={`project-nav-item ${
                        active ? 'project-nav-item-active' : ''
                      }`}
                      onClick={() => handleSelectProject(project)}
                    >
                      <div className="project-nav-top">
                        <strong className="project-nav-name">{project.name}</strong>
                        <span className={`stage-badge stage-${project.stage}`}>
                          {PROJECT_STAGE_LABELS[project.stage]}
                        </span>
                      </div>
                      <span className="muted">
                        任务进度：{done} / {total}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>

      <div className="card project-workspace">
        {!draft || !selectedProject ? (
          <div className="empty-state">
            请在左侧选择一个项目，或点击模板新建项目开始整理架构与面试话术。
          </div>
        ) : (
          <div className="stack">
            <div className="section-head">
              <div>
                <h2>{draft.name || '未命名项目'}</h2>
                <p className="muted">
                  当前状态：{PROJECT_STAGE_LABELS[draft.stage]} · 里程碑完成度{' '}
                  {completedMilestones}/{totalMilestones}（{completionPct}%）
                </p>
              </div>

              <div className="project-header-actions">
                {isDirty && <span className="badge badge-dirty">未保存修改</span>}
                <button
                  type="button"
                  className="btn btn-secondary btn-compact"
                  onClick={handlePushToDailyLog}
                >
                  + 记入 {activeDate} 学习
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-compact"
                  disabled={saving}
                  onClick={() => void handleSaveProject()}
                >
                  {saving ? '保存中...' : '保存项目'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-compact"
                  disabled={deleting}
                  onClick={() => void handleDeleteProject()}
                >
                  {deleting ? '删除中...' : '删除'}
                </button>
              </div>
            </div>

            {feedback && (
              <div
                className={`alert ${
                  feedback.type === 'success' ? 'alert-success' : 'alert-error'
                }`}
                role="status"
              >
                {feedback.text}
              </div>
            )}

            <div className="segmented" role="tablist" aria-label="项目视图切换">
              <button
                type="button"
                className={`seg-btn ${subTab === 'overview' ? 'seg-btn-active' : ''}`}
                onClick={() => setSubTab('overview')}
              >
                跟进任务与概览
              </button>
              <button
                type="button"
                className={`seg-btn ${subTab === 'architecture' ? 'seg-btn-active' : ''}`}
                onClick={() => setSubTab('architecture')}
              >
                STAR 简介与架构难点
              </button>
              <button
                type="button"
                className={`seg-btn ${subTab === 'interview' ? 'seg-btn-active' : ''}`}
                onClick={() => setSubTab('interview')}
              >
                面试追问话术
              </button>
            </div>

            {subTab === 'overview' && (
              <div className="stack">
                <div className="form-row">
                  <label className="field">
                    <span>项目名称</span>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(event) =>
                        setDraft({ ...draft, name: event.target.value })
                      }
                    />
                  </label>

                  <label className="field">
                    <span>当前推进阶段</span>
                    <select
                      className="select-input"
                      value={draft.stage}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          stage: event.target.value as ProjectStage,
                        })
                      }
                    >
                      {(
                        Object.entries(PROJECT_STAGE_LABELS) as [
                          ProjectStage,
                          string,
                        ][]
                      ).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="form-row">
                  <label className="field">
                    <span>核心技术栈</span>
                    <input
                      type="text"
                      placeholder="Spring Boot, MySQL, Redis, RabbitMQ..."
                      value={draft.tech_stack}
                      onChange={(event) =>
                        setDraft({ ...draft, tech_stack: event.target.value })
                      }
                    />
                  </label>

                  <div className="field">
                    <div className="field-label-row">
                      <span>代码仓库 / 文档链接（选填）</span>
                      {draft.repo_url.trim() && (
                        <a
                          href={draft.repo_url.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="link-btn"
                        >
                          打开链接 ↗
                        </a>
                      )}
                    </div>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={draft.repo_url}
                      onChange={(event) =>
                        setDraft({ ...draft, repo_url: event.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="milestone-box">
                  <div className="field-label-row">
                    <strong>项目里程碑与待办拆解</strong>
                    <span className="muted">
                      已完成 {completedMilestones} / {totalMilestones}（{completionPct}%）
                    </span>
                  </div>

                  <div className="progress-track" aria-hidden="true">
                    <div
                      className="progress-fill"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>

                  <ul className="milestone-list">
                    {draft.milestones.map((item) => (
                      <li key={item.id} className="milestone-item">
                        <label className="milestone-check">
                          <input
                            type="checkbox"
                            checked={item.done}
                            onChange={() => handleToggleMilestone(item.id)}
                          />
                          <span className={item.done ? 'milestone-done' : ''}>
                            {item.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          className="tag-remove"
                          onClick={() => handleRemoveMilestone(item.id)}
                          aria-label={`删除任务 ${item.text}`}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="milestone-add-row">
                    <input
                      type="text"
                      className="search-input"
                      placeholder="新增具体待办（例如：补充 JMeter 200 并发压测报告）..."
                      value={newMilestoneText}
                      onChange={(event) => setNewMilestoneText(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          handleAddMilestone()
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-compact"
                      onClick={handleAddMilestone}
                    >
                      添加任务
                    </button>
                  </div>
                </div>
              </div>
            )}

            {subTab === 'architecture' && (
              <div className="stack">
                <label className="field">
                  <span>1 分钟 STAR 电梯演讲（面试开场自我介绍用）</span>
                  <textarea
                    rows={5}
                    value={draft.pitch}
                    onChange={(event) =>
                      setDraft({ ...draft, pitch: event.target.value })
                    }
                  />
                </label>

                <label className="field">
                  <span>核心架构与技术选型理由（为什么用而不是简单堆组件）</span>
                  <textarea
                    rows={6}
                    value={draft.architecture_notes}
                    onChange={(event) =>
                      setDraft({ ...draft, architecture_notes: event.target.value })
                    }
                  />
                </label>

                <label className="field">
                  <span>核心难点与可验证压测指标（记录真实对比数据与环境条件）</span>
                  <textarea
                    rows={6}
                    value={draft.highlights}
                    onChange={(event) =>
                      setDraft({ ...draft, highlights: event.target.value })
                    }
                  />
                </label>
              </div>
            )}

            {subTab === 'interview' && (
              <div className="stack">
                <div className="field">
                  <div className="field-label-row">
                    <span>高频面试官追问与规范回答话术</span>
                    <button
                      type="button"
                      className="btn-template"
                      onClick={handleAppendQaSnippet}
                    >
                      + 插入标准追问复盘块
                    </button>
                  </div>
                  <textarea
                    rows={14}
                    value={draft.interview_qa}
                    onChange={(event) =>
                      setDraft({ ...draft, interview_qa: event.target.value })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
