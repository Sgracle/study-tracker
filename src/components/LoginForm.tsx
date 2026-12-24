import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setSubmitting(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      setErrorMessage(`登录失败：${error.message}`)
    }
    setSubmitting(false)
  }

  return (
    <main className="auth-shell">
      <section className="card auth-card">
        <header className="auth-header">
          <p className="eyebrow">STUDY TRACKER</p>
          <h1>实习备考记录</h1>
          <p className="muted">使用你在 Supabase 后台创建的个人账号登录。</p>
        </header>

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>邮箱</span>
            <input
              type="email"
              required
              autoComplete="email"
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
              autoComplete="current-password"
              placeholder="请输入登录密码"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {errorMessage && (
            <p className="alert alert-error" role="alert">
              {errorMessage}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? '正在登录...' : '登录'}
          </button>
        </form>
      </section>
    </main>
  )
}
