import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type AuthMode = 'login' | 'register'

const REGISTER_PASSCODE = 'linksama'

export function LoginForm() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passcode, setPasscode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  function switchMode(next: AuthMode) {
    setMode(next)
    setFeedback(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setFeedback({ type: 'error', text: '请输入邮箱地址。' })
      return
    }

    if (mode === 'register') {
      if (passcode.trim() !== REGISTER_PASSCODE) {
        setFeedback({ type: 'error', text: '暗号不正确，无法注册。' })
        return
      }
      if (password.length < 6) {
        setFeedback({ type: 'error', text: '密码长度至少为 6 位。' })
        return
      }
    }

    setSubmitting(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })
      if (error) {
        setFeedback({ type: 'error', text: `登录失败：${error.message}` })
      }
      setSubmitting(false)
      return
    }

    const redirectUrl = `${window.location.origin}${window.location.pathname}`
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    })

    if (error) {
      setFeedback({ type: 'error', text: `注册失败：${error.message}` })
      setSubmitting(false)
      return
    }

    if (data.session) {
      setSubmitting(false)
      return
    }

    setMode('login')
    setPasscode('')
    setFeedback({
      type: 'success',
      text: '注册成功。若项目开启了邮箱验证，请先点击邮箱中的确认链接后再登录。',
    })
    setSubmitting(false)
  }

  return (
    <main className="auth-shell">
      <section className="card auth-card">
        <header className="auth-header">
          <h1>实习备考</h1>
          <div className="segmented auth-mode-switch" role="tablist" aria-label="登录或注册">
            <button
              type="button"
              className={`seg-btn ${mode === 'login' ? 'seg-btn-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              登录
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === 'register' ? 'seg-btn-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              注册
            </button>
          </div>
        </header>

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>邮箱</span>
            <input
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className="field">
            <span>密码</span>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 6 : undefined}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              placeholder={mode === 'register' ? '至少 6 位密码' : '请输入登录密码'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {mode === 'register' && (
            <label className="field">
              <span>暗号</span>
              <input
                type="text"
                required
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="请输入暗号"
                value={passcode}
                onChange={(event) => setPasscode(event.target.value)}
              />
            </label>
          )}

          {feedback && (
            <p
              className={`alert ${
                feedback.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
              role={feedback.type === 'error' ? 'alert' : 'status'}
            >
              {feedback.text}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? mode === 'login'
                ? '正在登录...'
                : '正在注册...'
              : mode === 'login'
                ? '登录'
                : '验证暗号并注册'}
          </button>
        </form>
      </section>
    </main>
  )
}
