
import { NavLink } from 'react-router-dom'
import {
  Bookmark,
  BriefcaseBusiness,
  Search,
  RadioTower,
  LogOut,
} from 'lucide-react'
import type { AuthUser } from '../../lib/api'

const links = [
  { to: '/', label: 'Discover', icon: Search, end: true },
  { to: '/scheduled', label: 'Job alerts', icon: RadioTower },
  { to: '/saved', label: 'Saved jobs', icon: Bookmark },
]

type SidebarProps = {
  user: AuthUser
  onLogout: () => void
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const initials = user.full_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <BriefcaseBusiness size={17} strokeWidth={2.2} />
        </div>
        <span>jobspace<span className="brand-period">.</span></span>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={17} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <span className="status-dot" />
          <div>
            <strong>Personal workspace</strong>
            <small>Your search, in one place.</small>
          </div>
        </div>

        <div className="profile-row">
          <div className="avatar">{initials || 'U'}</div>

          <div className="profile-copy">
            <strong>{user.full_name}</strong>
            <small>{user.email}</small>
          </div>

          <button
            type="button"
            className="profile-logout"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
