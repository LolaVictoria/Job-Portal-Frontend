
import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'

import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { useAuth } from '../../context/AuthProvider'

export default function DashboardLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    setLogoutError('')

    try {
      await signOut()
      setMobileOpen(false)
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Unable to sign out. Please try again.',
      )
    }
  }

  if (!user) return null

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
        <Sidebar
          user={user}
          onLogout={handleLogout}
          onNavigate={() => setMobileOpen(false)}
        />
      </div>

      <main className="flex min-h-screen min-w-0 flex-col lg:ml-[260px]">
        <Navbar
          user={user}
          mobileOpen={mobileOpen}
          onMenuToggle={() => setMobileOpen(value => !value)}
          onLogout={handleLogout}
        />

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
            <Outlet />
          </div>

          <footer className="mt-10 flex flex-col gap-2 border-t border-[#e7ebe7] pt-5 text-[11px] tracking-wide text-[#98a49e] sm:flex-row sm:items-center sm:justify-between">
            <span>
              JOBSPACE <b className="px-1 text-[#c0c9c2]">·</b> A quieter way to search.
            </span>
            <span>Built for your next move.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
