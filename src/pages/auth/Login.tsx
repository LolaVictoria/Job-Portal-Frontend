
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider'

const fieldClass =
  'h-[46px] w-full rounded-xl border border-[#e2e9e4] bg-white px-3.5 text-sm text-[#263a33] outline-none transition placeholder:text-[#a6b0aa] focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0] disabled:opacity-60'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const locationState = location.state as {
    from?: { pathname?: string }
    signupSuccess?: boolean
  } | null

  const redirectTo = locationState?.from?.pathname || '/'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f7f5] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-2xl font-bold tracking-[0.18em] text-[#205d4b]"
          >
            JOBSPACE
          </Link>
          <p className="mt-3 text-sm text-[#87958d]">
            A quieter way to search.
          </p>
        </div>

        <section className="rounded-2xl border border-[#e7ebe7] bg-white p-6 shadow-sm sm:p-9">
          <div className="mb-7">
            <h1 className="text-2xl font-semibold text-[#263a33]">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#87958d]">
              Sign in to continue your job search.
            </p>
          </div>

          {locationState?.signupSuccess && (
            <div className="mb-5 rounded-xl border border-[#d5e9dc] bg-[#f1f8f3] px-4 py-3 text-sm text-[#286448]">
              Your account has been created. You can now sign in.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-[#f1d5d0] bg-[#fff8f6] px-4 py-3 text-sm text-[#a34e42]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-medium text-[#40534b]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                disabled={loading}
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="you@example.com"
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-medium text-[#40534b]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={loading}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Enter your password"
                className={fieldClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-[46px] w-full rounded-xl bg-[#167a67] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#105f51] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#87958d]">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[#167a67] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
