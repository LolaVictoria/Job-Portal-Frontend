import { NavLink } from 'react-router-dom'
import { Bookmark, BriefcaseBusiness, Search, RadioTower, Settings2 } from 'lucide-react'

const links = [
  { to: '/', label: 'Discover', icon: Search, end: true },
  { to: '/scheduled', label: 'Job alerts', icon: RadioTower },
  { to: '/saved', label: 'Saved jobs', icon: Bookmark },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><BriefcaseBusiness size={17} strokeWidth={2.2} /></div>
        <span>jobspace<span className="brand-period">.</span></span>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={17} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <span className="status-dot" />
          <div><strong>Personal workspace</strong><small>Your search, in one place.</small></div>
        </div>
        <div className="profile-row">
          <div className="avatar">D</div>
          <div className="profile-copy"><strong>My workspace</strong><small>Personal account</small></div>
          <Settings2 size={16} className="profile-settings" />
        </div>
      </div>
    </aside>
  )
}
