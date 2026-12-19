
import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
} from 'lucide-react'
import { login, registerAccount, type AuthUser } from '../lib/api'

type AuthProps = {
  onAuthenticated: (user: AuthUser) => void
}

export default function Auth({ onAuthenticated }: AuthProps) {
  const location = useLocation()
  const navigate = useNavigate()

  const pathname = location.pathname.replace(/\/+$/, '') || '/'

  const mode: 'login' | 'register' =
    pathname === '/signup' ? 'register' : 'login'

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setPassword('')
    setError('')
    setShowPassword(false)
  }, [mode])

  function changeMode(nextMode: 'login' | 'register') {
    if (loading) return

    navigate(nextMode === 'login' ? '/login' : '/signup')
  }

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
      const user =
        mode === 'register'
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
      setError(
        err instanceof Error
          ? err.message
          : 'Authentication failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.9fr)]">
      <section className="mx-auto flex w-full max-w-[440px] flex-col justify-center px-5 py-10 sm:px-8 lg:px-0 lg:py-14">
        <div className="flex items-center gap-3 text-[21px] font-extrabold tracking-[-1px] text-[#20332e]">
          <div className="grid size-[34px] place-items-center rounded-[10px] bg-[#dcefe5] text-[#205d4b]">
            <BriefcaseBusiness size={19} strokeWidth={2.1} />
          </div>
          <span>
            jobspace<span className="text-[#32836b]">.</span>
          </span>
        </div>

        <div className="mt-12 sm:mt-16">
          <div className="text-[9px] font-bold tracking-[1.5px] text-[#6d927f]">
            YOUR CAREER WORKSPACE
          </div>

          <h1 className="mt-3 text-[31px] leading-[1.15] font-bold tracking-[-1.7px] text-[#20332e] sm:text-[39px]">
            {mode === 'login'
              ? 'Welcome back.'
              : 'Make room for your next move.'}
          </h1>

          <p className="mt-3 max-w-[370px] text-[13px] leading-[1.7] text-[#7d8986]">
            {mode === 'login'
              ? 'Sign in to continue where your job search left off.'
              : 'Create an account to keep your job search organised in one place.'}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-1 rounded-lg border border-[#e8ede9] bg-[#f7f9f7] p-1">
          <button
            type="button"
            onClick={() => changeMode('login')}
            disabled={loading}
            aria-current={mode === 'login' ? 'page' : undefined}
            className={`min-h-[38px] rounded-md text-[11px] font-semibold transition ${
              mode === 'login'
                ? 'bg-white text-[#276d57] shadow-[0_1px_4px_rgba(20,50,35,0.08)]'
                : 'text-[#84918a] hover:text-[#276d57]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            Sign in
          </button>

          <button
            type="button"
            onClick={() => changeMode('register')}
            disabled={loading}
            aria-current={mode === 'register' ? 'page' : undefined}
            className={`min-h-[38px] rounded-md text-[11px] font-semibold transition ${
              mode === 'register'
                ? 'bg-white text-[#276d57] shadow-[0_1px_4px_rgba(20,50,35,0.08)]'
                : 'text-[#84918a] hover:text-[#276d57]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            Create account
          </button>
        </div>

        <form className="mt-6 grid gap-[18px]" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="grid min-w-0 gap-2">
              <span className="text-[9px] font-bold tracking-[1px] text-[#718078]">
                FULL NAME
              </span>
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={event => setFullName(event.target.value)}
                placeholder="Your full name"
                required
                minLength={2}
                maxLength={100}
                className="min-h-[46px] w-full rounded-[7px] border border-[#e1e8e2] bg-white px-[13px] text-xs text-[#34443e] outline-none transition placeholder:text-[#aab4ae] focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]"
              />
            </label>
          )}

          <label className="grid min-w-0 gap-2">
            <span className="text-[9px] font-bold tracking-[1px] text-[#718078]">
              EMAIL ADDRESS
            </span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              maxLength={254}
              className="min-h-[46px] w-full rounded-[7px] border border-[#e1e8e2] bg-white px-[13px] text-xs text-[#34443e] outline-none transition placeholder:text-[#aab4ae] focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]"
            />
          </label>

          <label className="grid min-w-0 gap-2">
            <span className="text-[9px] font-bold tracking-[1px] text-[#718078]">
              PASSWORD
            </span>

            <div className="flex min-h-[46px] items-center gap-2.5 rounded-[7px] border border-[#e1e8e2] bg-white px-3 text-[#87958d] transition focus-within:border-[#8bbca8] focus-within:ring-[3px] focus-within:ring-[#edf6f0]">
              <LockKeyhole size={16} className="shrink-0" />

              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder={
                  mode === 'register'
                    ? 'At least 10 characters'
                    : 'Enter your password'
                }
                required
                minLength={mode === 'register' ? 10 : 1}
                maxLength={128}
                className="h-[43px] min-w-0 flex-1 border-0 bg-transparent text-xs text-[#34443e] outline-none placeholder:text-[#aab4ae]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="grid size-7 shrink-0 place-items-center rounded text-[#87958d] transition hover:bg-[#f3f7f3] hover:text-[#276d57]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {mode === 'register' && (
              <small className="text-[10px] text-[#8b9690]">
                Use at least 10 characters.
              </small>
            )}
          </label>

          {error && (
            <div
              className="rounded-[7px] border border-[#f1d5d0] bg-[#fff8f6] px-3 py-[11px] text-[11px] leading-[1.5] text-[#a34e42]"
              role="alert"
            >
              {error}
            </div>
          )}

          <button
            className="mt-1 flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-[7px] border border-[#167a67] bg-[#167a67] text-xs font-semibold text-white transition hover:bg-[#105f51] disabled:cursor-wait disabled:opacity-65"
            type="submit"
            disabled={loading}
          >
            {loading
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}

            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="mt-[23px] text-center text-[11px] text-[#89948e]">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}

          <button
            type="button"
            onClick={() =>
              changeMode(mode === 'login' ? 'register' : 'login')
            }
            disabled={loading}
            className="ml-1 font-bold text-[#24765f] transition hover:text-[#105f51] disabled:opacity-60"
          >
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>

        <div className="mt-10 flex items-center justify-center gap-2 text-center text-[10px] text-[#98a29c] sm:mt-12">
          <LockKeyhole size={14} />
          <span>
            Your account is protected with secure, private sessions.
          </span>
        </div>
      </section>

      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_80%_10%,rgba(115,175,144,0.2),transparent_42%),#182c2b] px-[clamp(35px,6vw,90px)] pt-[70px] pb-[35px] text-[#edf4f0] lg:flex">
        <div className="my-auto max-w-[480px]">
          <div className="text-[9px] font-bold tracking-[1.5px] text-[#9bd2b8]">
            LESS SCATTER. MORE FOCUS.
          </div>

          <h2 className="mt-5 mb-[17px] max-w-[450px] text-[clamp(32px,4vw,49px)] leading-[1.13] font-bold tracking-[-2px] text-[#f3faf5]">
            Your next opportunity deserves a better system.
          </h2>

          <p className="max-w-[390px] text-[13px] leading-[1.8] text-[#a9bdb5]">
            Search across job sources, keep useful roles close and manage
            your shortlist without losing the details.
          </p>

          <div className="mt-12 grid border-t border-[#34504a]">
            <div className="flex items-center gap-[17px] border-b border-[#34504a] py-[17px]">
              <span className="font-mono text-[10px] font-semibold text-[#8ac9aa]">
                01
              </span>
              <strong className="text-xs font-medium text-[#e0ebe5]">
                Discover opportunities
              </strong>
            </div>

            <div className="flex items-center gap-[17px] border-b border-[#34504a] py-[17px]">
              <span className="font-mono text-[10px] font-semibold text-[#8ac9aa]">
                02
              </span>
              <strong className="text-xs font-medium text-[#e0ebe5]">
                Keep your shortlist organised
              </strong>
            </div>

            <div className="flex items-center gap-[17px] border-b border-[#34504a] py-[17px]">
              <span className="font-mono text-[10px] font-semibold text-[#8ac9aa]">
                03
              </span>
              <strong className="text-xs font-medium text-[#e0ebe5]">
                Return to your search anytime
              </strong>
            </div>
          </div>
        </div>

        <div className="text-[9px] font-bold tracking-[1.2px] text-[#91a69d]">
          JOBSPACE <span className="text-[#8bd0b4]">·</span> A quieter way to
          search.
        </div>
      </aside>
    </main>
  )
}
