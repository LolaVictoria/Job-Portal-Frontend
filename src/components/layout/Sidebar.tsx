
import { NavLink } from 'react-router-dom'
import {
  Bookmark,
  BriefcaseBusiness,
  Search,
  RadioTower,
  BellRing,
  LogOut,
} from 'lucide-react'
import type { AuthUser } from '../../lib/api'

const links = [
  { to: '/', label: 'Discover', icon: Search, end: true },
  { to: '/scheduled', label: 'Job alerts', icon: RadioTower },
  { to: '/personal-alerts', label: 'Personal alerts', icon: BellRing },
  { to: '/saved', label: 'Saved jobs', icon: Bookmark },
]

type SidebarProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: () => void
}

export default function Sidebar({
  user,
  onLogout,
  onNavigate,
}: SidebarProps) {
  const initials = (user.full_name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-white/[0.07] bg-[#182c2b] text-white">
      <div className="flex items-center gap-3 px-6 py-7">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#167a67] text-white shadow-sm">
          <BriefcaseBusiness size={18} strokeWidth={2.2} />
        </div>

        <span className="text-[19px] font-bold tracking-[-0.8px]">
          jobspace<span className="text-[#58b99b]">.</span>
        </span>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex flex-col gap-1 px-3 pt-5"
      >
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white/[0.11] text-white'
                  : 'text-[#a8bab5] hover:bg-white/[0.06] hover:text-white',
              ].join(' ')
            }
          >
            <Icon size={17} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-3 pb-5 pt-6">
        <div className="flex items-center gap-3 border-t border-white/[0.08] px-2 pt-4">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#31534b] text-xs font-semibold text-[#d9eee5]">
            {initials || 'U'}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {user.full_name}
            </p>
            <p className="mt-1 truncate text-xs text-[#91a59f]">
              {user.email}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-[#91a59f] transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
