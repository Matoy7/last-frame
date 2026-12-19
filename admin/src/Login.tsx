import { useState } from 'react'
import { Wordmark } from '../../src/components/Wordmark.tsx'
import { api } from './api.ts'

export function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <div className="login">
      <form
        className="login__card stack"
        onSubmit={async (e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          setBusy(true)
          setError('')
          try {
            await api.login(String(data.get('user')), String(data.get('password')))
            onDone()
          } catch (err) {
            setError((err as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <div className="login__brand">
          <Wordmark />
          <span className="muted">ממשק ניהול</span>
        </div>
        <label className="field">
          <span className="field__label">שם משתמש</span>
          <input className="input" name="user" autoComplete="username" required autoFocus dir="ltr" />
        </label>
        <label className="field">
          <span className="field__label">סיסמה</span>
          <input className="input" name="password" type="password" autoComplete="current-password" required dir="ltr" />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn--primary btn--wide" disabled={busy}>
          {busy ? 'מתחבר…' : 'כניסה'}
        </button>
      </form>
    </div>
  )
}
