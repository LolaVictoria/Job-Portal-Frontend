
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerAccount } from '../../lib/api'

export default function Signup() {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await registerAccount({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      })

      navigate('/login', {
        replace: true,
        state: { signupSuccess: true },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account. Please try again.',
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
            to="/login"
            className="text-2xl font-bold tracking-[0.18em] text-[#205d4b]"
          >
            JOBSPACE
          </Link>
          <p className="mt-3 text-sm text-[#87958d]">
            A quieter way to search.
          </p>
        </div>

        <section className="rounded-2xl border border-[#e7ebe7] bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-7">
            <h1 className="text-2xl font-semibold text-[#263a33]">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#87958d]">
              Set up your account to organise your job search.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-[#f1d5d0] bg-[#fff8f6] px-4 py-3 text-sm text-[#a34e42]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-medium text-[#40534b]"
              >
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={event => setFullName(event.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-[#dfe6df] bg-white px-4 py-3 text-sm text-[#263a33] outline-none transition placeholder:text-[#a6b0aa] focus:border-[#167a67] focus:ring-2 focus:ring-[#167a67]/10"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#40534b]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#dfe6df] bg-white px-4 py-3 text-sm text-[#263a33] outline-none transition placeholder:text-[#a6b0aa] focus:border-[#167a67] focus:ring-2 focus:ring-[#167a67]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#40534b]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[#dfe6df] bg-white px-4 py-3 text-sm text-[#263a33] outline-none transition placeholder:text-[#a6b0aa] focus:border-[#167a67] focus:ring-2 focus:ring-[#167a67]/10"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-[#40534b]"
              >
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                placeholder="Enter your password again"
                className="w-full rounded-lg border border-[#dfe6df] bg-white px-4 py-3 text-sm text-[#263a33] outline-none transition placeholder:text-[#a6b0aa] focus:border-[#167a67] focus:ring-2 focus:ring-[#167a67]/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#167a67] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#105f51] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#87958d]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#167a67] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
