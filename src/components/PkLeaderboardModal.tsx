import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ALL_BAGU_TOPICS, ALL_CODETOP_PROBLEMS } from '../data/curriculum'
import { supabase } from '../lib/supabase'
import type { PkLeaderboardEntry, PkRankMode } from '../types/pk'
import { computeEntryScore, PK_SETUP_SQL, sortPkEntries } from '../types/pk'

interface PkLeaderboardModalProps {
  open: boolean
  userId: string
  entries: PkLeaderboardEntry[]
  loading: boolean
  setupMissing: boolean
  errorText: string | null
  onClose: () => void
  onRefresh: () => Promise<void>
}

const TOTAL_ALGO = ALL_CODETOP_PROBLEMS.length
const TOTAL_BAGU = ALL_BAGU_TOPICS.length
const TOTAL_ALL = TOTAL_ALGO + TOTAL_BAGU

function formatLastActive(iso: string | null, nowMs: number): {
  label: string
  isRecent: boolean
} {
  if (!iso) return { label: '尚未活跃', isRecent: false }
  const ts = Date.parse(iso)
  if (Number.isNaN(ts)) return { label: '尚未活跃', isRecent: false }
  const diffMin = Math.max(0, Math.floor((nowMs - ts) / 60000))
  if (diffMin < 5) return { label: '刚刚活跃', isRecent: true }
  if (diffMin < 30) return { label: `${diffMin} 分钟前`, isRecent: true }
  if (diffMin < 60) return { label: `${diffMin} 分钟前`, isRecent: false }
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return { label: `${diffHr} 小时前`, isRecent: false }
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay === 1) return { label: '昨天', isRecent: false }
  return { label: `${diffDay} 天前`, isRecent: false }
}

export function PkLeaderboardModal({
  open,
  userId,
  entries,
  loading,
  setupMissing,
  errorText,
  onClose,
  onRefresh,
}: PkLeaderboardModalProps) {
  const [mode, setMode] = useState<PkRankMode>('today')
  const [nowMs] = useState(() => Date.now())
  const [editingProfile, setEditingProfile] = useState(false)
  const [nicknameInput, setNicknameInput] = useState('')
  const [roleInput, setRoleInput] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null)
  const [copiedSql, setCopiedSql] = useState(false)

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const ranked = sortPkEntries(entries, mode)
  const myIndex = ranked.findIndex((e) => e.user_id === userId)
  const myEntry = myIndex >= 0 ? ranked[myIndex] : null
  const aheadEntry = myIndex > 0 ? ranked[myIndex - 1] : null

  const topScore = ranked.length > 0 ? computeEntryScore(ranked[0], mode) : 0

  function openProfileEditor() {
    setNicknameInput(myEntry?.nickname ?? '')
    setRoleInput(myEntry?.target_role ?? '')
    setProfileFeedback(null)
    setEditingProfile((prev) => !prev)
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanNick = nicknameInput.trim().slice(0, 16)
    const cleanRole = roleInput.trim().slice(0, 20)
    if (!cleanNick) {
      setProfileFeedback('请输入昵称（最多 16 字）')
      return
    }
    setSavingProfile(true)
    setProfileFeedback(null)
    const { error } = await supabase.from('profiles').upsert(
      {
        user_id: userId,
        nickname: cleanNick,
        target_role: cleanRole,
      },
      { onConflict: 'user_id' },
    )
    setSavingProfile(false)
    if (error) {
      setProfileFeedback(`保存失败：${error.message}`)
      return
    }
    setEditingProfile(false)
    await onRefresh()
  }

  async function handleCopySql() {
    try {
      await navigator.clipboard.writeText(PK_SETUP_SQL)
      setCopiedSql(true)
      window.setTimeout(() => setCopiedSql(false), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  function renderGapLine(): string | null {
    if (!myEntry) return null
    if (myIndex === 0) {
      if (ranked.length <= 1) return '邀请同学注册加入后即可实时对比进度'
      return '当前排名第 1，保持每日双环节奏'
    }
    if (!aheadEntry) return null
    if (mode === 'today') {
      const diff =
        aheadEntry.today_algo * 2 +
        aheadEntry.today_bagu -
        (myEntry.today_algo * 2 + myEntry.today_bagu)
      if (diff <= 0) return `与第 ${myIndex} 名（${aheadEntry.nickname}）今日积分持平`
      return `距第 ${myIndex} 名（${aheadEntry.nickname}）差 ${diff} 卷度分（1 算法=2 分，1 八股=1 分）`
    }
    if (mode === 'week') {
      const diff = aheadEntry.week_problems - myEntry.week_problems
      if (diff <= 0) return `与第 ${myIndex} 名（${aheadEntry.nickname}）近 7 天刷题持平`
      return `距第 ${myIndex} 名（${aheadEntry.nickname}）还差 ${diff} 题`
    }
    const diff =
      aheadEntry.codetop_done +
      aheadEntry.bagu_done -
      (myEntry.codetop_done + myEntry.bagu_done)
    if (diff <= 0) return `与第 ${myIndex} 名（${aheadEntry.nickname}）总完成项持平`
    return `距第 ${myIndex} 名（${aheadEntry.nickname}）还差 ${diff} 项`
  }

  return (
    <div
      className="release-scrim pk-scrim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pk-modal-title"
      onClick={onClose}
    >
      <div
        className="card pk-modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pk-modal-head">
          <div className="pk-head-left">
            <h2 id="pk-modal-title">好友 PK 榜</h2>
            <span className="pk-member-count">{ranked.length} 人</span>
          </div>
          <div className="pk-head-actions">
            {!setupMissing && (
              <button
                type="button"
                className="mini-btn"
                disabled={loading}
                onClick={() => void onRefresh()}
              >
                {loading ? '刷新中' : '刷新'}
              </button>
            )}
            <button
              type="button"
              className="mini-btn"
              onClick={onClose}
            >
              关闭
            </button>
          </div>
        </div>

        {setupMissing ? (
          <div className="pk-setup-box">
            <p className="muted">
              Supabase 尚未初始化 PK 榜单函数（仅公开进度数字，项目与私人笔记保持隔离）。复制以下 SQL 在 Supabase SQL Editor 执行一次即可启用：
            </p>
            <div className="pk-setup-actions">
              <button
                type="button"
                className="btn btn-primary btn-compact"
                onClick={() => void handleCopySql()}
              >
                {copiedSql ? '已复制 SQL ✓' : '复制 PK 建表 SQL'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                disabled={loading}
                onClick={() => void onRefresh()}
              >
                {loading ? '检查中...' : '已执行，重新加载'}
              </button>
            </div>
          </div>
        ) : (
          <>
            {errorText && (
              <div className="alert alert-error" role="alert">
                {errorText}
              </div>
            )}

            {myEntry && (
              <div className="pk-me-strip">
                <div className="pk-me-top">
                  <div className="pk-me-meta">
                    <span className="pk-me-rank">#{myIndex + 1}</span>
                    <strong>{myEntry.nickname}</strong>
                    {myEntry.target_role && (
                      <span className="pk-role-text">{myEntry.target_role}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={openProfileEditor}
                  >
                    {editingProfile ? '取消' : '改昵称'}
                  </button>
                </div>
                {renderGapLine() && (
                  <p className="pk-gap-line">{renderGapLine()}</p>
                )}

                {editingProfile && (
                  <form className="pk-profile-form" onSubmit={handleSaveProfile}>
                    <div className="pk-profile-inputs">
                      <input
                        type="text"
                        maxLength={16}
                        placeholder="昵称（如：林同学）"
                        value={nicknameInput}
                        onChange={(e) => setNicknameInput(e.target.value)}
                        aria-label="榜单昵称"
                      />
                      <input
                        type="text"
                        maxLength={20}
                        placeholder="方向（如：Agent 后端）"
                        value={roleInput}
                        onChange={(e) => setRoleInput(e.target.value)}
                        aria-label="目标方向"
                      />
                    </div>
                    {profileFeedback && (
                      <span className="pk-profile-error">{profileFeedback}</span>
                    )}
                    <button
                      type="submit"
                      className="btn btn-primary btn-compact"
                      disabled={savingProfile}
                    >
                      {savingProfile ? '保存中...' : '保存资料'}
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="segmented pk-mode-tabs" role="tablist" aria-label="排名维度">
              {(
                [
                  ['today', '今日'],
                  ['week', '近 7 天'],
                  ['total', '总进度'],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={mode === tabId}
                  className={`seg-btn ${mode === tabId ? 'seg-btn-active' : ''}`}
                  onClick={() => setMode(tabId)}
                >
                  {label}
                </button>
              ))}
            </div>

            <ul className="pk-list">
              {ranked.map((entry, idx) => {
                const isMe = entry.user_id === userId
                const active = formatLastActive(entry.last_active_at, nowMs)
                const score = computeEntryScore(entry, mode)
                const barPct =
                  mode === 'total'
                    ? Math.min(100, Math.round((score / TOTAL_ALL) * 100))
                    : topScore > 0
                      ? Math.min(100, Math.round((score / topScore) * 100))
                      : 0

                return (
                  <li
                    key={entry.user_id}
                    className={`pk-row ${isMe ? 'pk-row-me' : ''}`}
                  >
                    <span
                      className={`pk-rank-num ${
                        idx === 0
                          ? 'pk-rank-1'
                          : idx === 1
                            ? 'pk-rank-2'
                            : idx === 2
                              ? 'pk-rank-3'
                              : ''
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <div className="pk-row-main">
                      <div className="pk-row-top">
                        <div className="pk-name-group">
                          <span className="pk-name">{entry.nickname}</span>
                          {isMe && <span className="pk-me-tag">我</span>}
                          {entry.target_role && (
                            <span className="pk-role-text">{entry.target_role}</span>
                          )}
                        </div>

                        <div className="pk-metric-right">
                          {mode === 'today' ? (
                            <span className="pk-metric-val">
                              算 {entry.today_algo} · 八 {entry.today_bagu}
                            </span>
                          ) : mode === 'week' ? (
                            <span className="pk-metric-val">
                              {entry.week_problems} 题
                            </span>
                          ) : (
                            <span className="pk-metric-val">
                              算 {entry.codetop_done}/{TOTAL_ALGO} · 八 {entry.bagu_done}/{TOTAL_BAGU}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pk-bar-track" aria-hidden="true">
                        <div
                          className={`pk-bar-fill ${isMe ? 'pk-bar-fill-me' : ''}`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>

                      <div className="pk-row-sub">
                        <span className="pk-active-meta">
                          {active.isRecent && (
                            <span className="pk-online-dot" aria-hidden="true" />
                          )}
                          {active.label}
                        </span>
                        <span className="pk-sub-stats">
                          {entry.streak_days > 0
                            ? `连卡 ${entry.streak_days}天`
                            : `累计 ${entry.total_days}天`}
                          {mode !== 'total' &&
                            ` · 总 ${entry.codetop_done}题/${entry.bagu_done}八`}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <p className="pk-privacy-foot">
              仅汇总刷题、八股与打卡数值，个人项目与私人备忘互相不可见
            </p>
          </>
        )}
      </div>
    </div>
  )
}
