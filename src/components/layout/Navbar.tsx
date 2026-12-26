
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, LogOut, UserRound } from 'lucide-react'

import type { AuthUser } from '../../lib/api'

interface NavbarProps {
  user: AuthUser
  onMenuToggle: () => void
  mobileOpen: boolean
  onLogout: () => void
}

const pageNames: Record<string, string> = {
  '/': 'Discover',
  '/scheduled': 'Job alerts',
  '/personal-alerts': 'Personal alerts',
  '/saved': 'Saved jobs',
}

export default function Navbar({
  user,
  onMenuToggle,
  mobileOpen,
  onLogout,
}: NavbarProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setProfileOpen(false)
  }, [location.pathname])

  const currentPath = location.pathname.replace(/\/+$/, '') || '/'

  const currentPage = currentPath.startsWith('/saved/')
    ? 'Saved job'
    : pageNames[currentPath] || 'Discover'

  const initials = (user.full_name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  function handleLogout() {
    setProfileOpen(false)
    onLogout()
  }

  return (
    <header className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between border-b border-[#e7ebe7] bg-white px-5 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#687a72] transition hover:bg-[#f1f5f1] lg:hidden"
          onClick={onMenuToggle}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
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
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-[#f3f6f3]"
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
                    onClick={handleLogout}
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
  )
}
