
import { useState, type FormEvent } from 'react'
import { BriefcaseBusiness, ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { login, registerAccount, type AuthUser } from '../lib/api'

type AuthProps = {
  onAuthenticated: (user: AuthUser) => void
}

export default function Auth({ onAuthenticated }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }

    if (password.length < (mode === 'register' ? 10 : 1)) {
      setError(
        mode === 'register'
          ? 'Your password must contain at least 10 characters.'
          : 'Please enter your password.',
      )
      return
    }

    setLoading(true)

    try {
      const user = mode === 'register'
        ? await registerAccount({
            email: email.trim(),
            full_name: fullName.trim(),
            password,
          })
        : await login({
            email: email.trim(),
            password,
          })

      onAuthenticated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function changeMode(nextMode: 'login' | 'register') {
    setMode(nextMode)
    setError('')
    setPassword('')
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-brand">
          <div className="auth-brand-mark">
            <BriefcaseBusiness size={19} strokeWidth={2.1} />
          </div>
          <span>jobspace<span>.</span></span>
        </div>

        <div className="auth-intro">
          <div className="auth-eyebrow">YOUR CAREER WORKSPACE</div>
          <h1>{mode === 'login' ? 'Welcome back.' : 'Make room for your next move.'}</h1>
          <p>
            {mode === 'login'
              ? 'Sign in to continue where your job search left off.'
              : 'Create an account to keep your job search organised in one place.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => changeMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => changeMode('register')}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="auth-field">
              <span>FULL NAME</span>
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={event => setFullName(event.target.value)}
                placeholder="Your full name"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
          )}

          <label className="auth-field">
            <span>EMAIL ADDRESS</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              maxLength={254}
            />
          </label>

          <label className="auth-field">
            <span>PASSWORD</span>
            <div className="auth-password-wrap">
              <LockKeyhole size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder={mode === 'register' ? 'At least 10 characters' : 'Enter your password'}
                required
                minLength={mode === 'register' ? 10 : 1}
                maxLength={128}
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {mode === 'register' && (
              <small className="auth-field-hint">
                Use at least 10 characters.
              </small>
            )}
          </label>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? mode === 'login' ? 'Signing in…' : 'Creating account…'
              : mode === 'login' ? 'Sign in' : 'Create account'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <button
            type="button"
            onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>

        <div className="auth-security">
          <LockKeyhole size={14} />
          <span>Your account is protected with secure, private sessions.</span>
        </div>
      </section>

      <aside className="auth-aside">
        <div className="auth-aside-content">
          <div className="auth-aside-kicker">LESS SCATTER. MORE FOCUS.</div>
          <h2>Your next opportunity deserves a better system.</h2>
          <p>
            Search across job sources, keep useful roles close and manage
            your shortlist without losing the details.
          </p>

          <div className="auth-feature-list">
            <div><span>01</span><strong>Discover opportunities</strong></div>
            <div><span>02</span><strong>Keep your shortlist organised</strong></div>
            <div><span>03</span><strong>Return to your search anytime</strong></div>
          </div>
        </div>
        <div className="auth-aside-footer">JOBSPACE <span>·</span> A quieter way to search.</div>
      </aside>
    </main>
  )
}
