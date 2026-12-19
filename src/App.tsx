
import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronRight, RefreshCw } from 'lucide-react'
import Sidebar from './components/layout/Sidebar'
import Discover from './pages/Discover'
import Scheduled from './pages/Scheduled'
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
  const [user, setUser] = useState<AuthUser | null>(null)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('checking')
  const [sessionError, setSessionError] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const location = useLocation()
  const navigate = useNavigate()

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

  async function handleLogout() {
    setLogoutError('')

    try {
      await logout()
      setUser(null)
      setSessionStatus('unauthenticated')
      setMobileOpen(false)
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Could not log out. Please try again.',
      )
    }
  }

  const isAuthRoute =
    location.pathname === '/login' || location.pathname === '/signup'

  if (sessionStatus === 'checking') {
    return (
      <div className="session-screen">
        <div className="loader" />
        <strong>Checking your session…</strong>
      </div>
    )
  }

  if (sessionStatus === 'error') {
    return (
      <div className="session-screen">
        <div className="session-error-card">
          <div className="auth-brand-mark">
            <RefreshCw size={18} />
          </div>
          <h1>We couldn't connect.</h1>
          <p>{sessionError}</p>
          <button
            className="auth-submit"
            onClick={() => setRetryCount(value => value + 1)}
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
        <Route path="/login" element={<Auth onAuthenticated={handleAuthenticated} />} />
        <Route path="/signup" element={<Auth onAuthenticated={handleAuthenticated} />} />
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
    '/saved': 'Saved jobs',
  }

  const currentPage = location.pathname.startsWith('/saved/')
    ? 'Saved job'
    : (pageNames[location.pathname] || 'Discover')

  const initials = user.full_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className={mobileOpen ? 'sidebar-wrap mobile-visible' : 'sidebar-wrap'}>
        <Sidebar user={user} onLogout={handleLogout} />
      </div>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{currentPage}</strong>
          </div>

          <div className="topbar-right">
            <span className="api-indicator"><i /> Signed in</span>
            <div className="top-avatar" title={user.full_name}>
              {initials || 'U'}
            </div>
          </div>
        </header>

        <div className="content-wrap">
          {logoutError && (
            <div className="error-banner">
              <span>{logoutError}</span>
              <button onClick={() => setLogoutError('')}>Dismiss</button>
            </div>
          )}

          <Routes>
            <Route path="/" element={<Discover />} />
            <Route path="/scheduled" element={<Scheduled />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/saved/:id" element={<SavedJobDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <footer className="app-footer">
            <span>JOBSPACE <b>·</b> A quieter way to search.</span>
            <span>Built for your next move.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
