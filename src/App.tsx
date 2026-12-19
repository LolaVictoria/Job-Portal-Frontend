
import { useEffect, useState } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  Menu,
  X,
  RefreshCw,
  ChevronDown,
  LogOut,
  UserRound,
} from 'lucide-react'

import Sidebar from './components/layout/Sidebar'
import Discover from './pages/Discover'
import Scheduled from './pages/Scheduled'
import PersonalAlerts from './pages/PersonalAlerts'
import Saved from './pages/Saved'
import SavedJobDetail from './pages/SavedJobDetail'
import Auth from './pages/Auth'

import {
  ApiError,
  getCurrentUser,
  logout,
  type AuthUser,
} from './lib/api'

type SessionStatus = 'checking' | 'authenticated' | 'unauthenticated' | 'error'

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('checking')
  const [sessionError, setSessionError] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const location = useLocation()
  const navigate = useNavigate()

  const currentPath = location.pathname.replace(/\/+$/, '') || '/'
  const isAuthRoute =
    currentPath === '/login' || currentPath === '/signup'

  useEffect(() => {
    let active = true

    async function checkSession() {
      setSessionStatus('checking')
      setSessionError('')

      try {
        const currentUser = await getCurrentUser()

        if (active) {
          setUser(currentUser)
          setSessionStatus('authenticated')
        }
      } catch (error) {
        if (!active) return

        if (error instanceof ApiError && error.status === 401) {
          setUser(null)
          setSessionStatus('unauthenticated')
        } else {
          setSessionError(
            error instanceof Error
              ? error.message
              : 'Could not verify your session. Please try again.',
          )
          setSessionStatus('error')
        }
      }
    }

    void checkSession()

    return () => {
      active = false
    }
  }, [retryCount])

  function handleAuthenticated(authenticatedUser: AuthUser) {
    setUser(authenticatedUser)
    setSessionError('')
    setSessionStatus('authenticated')
    navigate('/', { replace: true })
  }

  function requestLogout() {
    setProfileOpen(false)
    setLogoutConfirmOpen(true)
  }

  async function handleLogout() {
    setLogoutError('')

    try {
      await logout()

      setUser(null)
      setSessionStatus('unauthenticated')
      setMobileOpen(false)
      setProfileOpen(false)
      setLogoutConfirmOpen(false)

      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Could not log out. Please try again.',
      )
      setLogoutConfirmOpen(false)
    }
  }

  if (sessionStatus === 'checking') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f6f7f5] text-[#202b2b]">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#dcefe5] border-t-[#167a67]" />
        <strong className="text-sm font-medium">
          Checking your session…
        </strong>
      </div>
    )
  }

  if (sessionStatus === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f7f5] px-5 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[#e7ebe7] bg-white p-8 shadow-sm">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf5f0] text-[#167a67]">
            <RefreshCw size={18} />
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-[#20332e]">
            We couldn't connect.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#7d8986]">
            {sessionError}
          </p>

          <button
            type="button"
            onClick={() => setRetryCount(value => value + 1)}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#167a67] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#105f51]"
          >
            Try again <RefreshCw size={15} />
          </button>
        </div>
      </div>
    )
  }

  if (sessionStatus === 'unauthenticated' || !user) {
    return (
      <Routes>
        <Route
          path="/login"
          element={<Auth onAuthenticated={handleAuthenticated} />}
        />

        <Route
          path="/signup"
          element={<Auth onAuthenticated={handleAuthenticated} />}
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (isAuthRoute) {
    return <Navigate to="/" replace />
  }

  const pageNames: Record<string, string> = {
    '/': 'Discover',
    '/scheduled': 'Job alerts',
    '/personal-alerts': 'Personal alerts',
    '/saved': 'Saved jobs',
  }

  const currentPage = currentPath.startsWith('/saved/')
    ? 'Saved job'
    : pageNames[currentPath] || 'Discover'

  const initials = user.full_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-[#202b2b]">
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-[#182c2b]/40 lg:hidden"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={[
          'fixed inset-y-0 left-0 z-40 w-[260px] shrink-0 transition-transform duration-200 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <Sidebar user={user} onLogout={requestLogout} />
      </div>

      <main className="flex min-h-screen min-w-0 flex-col lg:ml-[260px]">
        <header className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between border-b border-[#e7ebe7] bg-white px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#687a72] transition hover:bg-[#f1f5f1] lg:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            <div className="flex min-w-0 items-center text-sm">
              <strong className="truncate font-semibold text-[#263a33]">
                {currentPage}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-4">
            

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(value => !value)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Open profile menu"
                className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-[#f3f6f3]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dcefe5] text-xs font-semibold text-[#205d4b]">
                  {initials || 'U'}
                </span>

                <ChevronDown
                  size={14}
                  className={`text-[#87958d] transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close profile menu"
                    className="fixed inset-0 z-30 cursor-default"
                    onClick={() => setProfileOpen(false)}
                  />

                  <div
                    role="menu"
                    className="absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-[#e7ebe7] bg-white py-2 shadow-lg shadow-[#182c2b]/10"
                  >
                    <div className="border-b border-[#edf0ed] px-4 py-3">
                      <p className="truncate text-sm font-semibold text-[#263a33]">
                        {user.full_name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#87958d]">
                        {user.email}
                      </p>
                    </div>

                    <div className="p-1.5">
                      <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#64736d]">
                        <UserRound size={16} />
                        <span>Account</span>
                      </div>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={requestLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#c05249] transition hover:bg-[#fff5f3]"
                      >
                        <LogOut size={16} />
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="flex flex-1 flex-col px-5 py-6 sm:px-8 sm:py-8">
          {logoutError && (
            <div className="mb-5 flex items-center justify-between gap-4 rounded-lg border border-[#f1d5d0] bg-[#fff8f6] px-4 py-3 text-sm text-[#a34e42]">
              <span>{logoutError}</span>
              <button
                type="button"
                onClick={() => setLogoutError('')}
                className="shrink-0 font-medium hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Discover />} />
              <Route path="/scheduled" element={<Scheduled />} />
              <Route path="/personal-alerts" element={<PersonalAlerts />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/saved/:id" element={<SavedJobDetail />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <footer className="mt-10 flex flex-col gap-2 border-t border-[#e7ebe7] pt-5 text-[11px] tracking-wide text-[#98a49e] sm:flex-row sm:items-center sm:justify-between">
            <span>
              JOBSPACE <b className="px-1 text-[#c0c9c2]">·</b> A quieter way to search.
            </span>
            <span>Built for your next move.</span>
          </footer>
        </div>
      </main>

      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#182c2b]/45 px-5 py-8"
          onClick={() => setLogoutConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            className="w-full max-w-sm rounded-2xl border border-[#e7ebe7] bg-white p-6 shadow-xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0ed] text-[#c05249]">
              <LogOut size={19} />
            </div>

            <h2
              id="logout-dialog-title"
              className="text-lg font-semibold text-[#263a33]"
            >
              Sign out?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#7d8986]">
              Are you sure you want to sign out of your Jobspace account?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="rounded-lg border border-[#e1e8e2] px-4 py-2.5 text-sm font-medium text-[#596b62] transition hover:bg-[#f6f8f6]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-lg bg-[#c05249] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#a9433b]"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
