import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Menu, X, ChevronRight } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Discover from './pages/Discover'
import Scheduled from './pages/Scheduled'
import Saved from './pages/Saved'
import SavedJobDetail from './pages/SavedJobDetail'

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const pageNames: Record<string, string> = { '/': 'Discover', '/scheduled': 'Job alerts', '/saved': 'Saved jobs' }
  const currentPage = location.pathname.startsWith('/saved/') ? 'Saved job' : (pageNames[location.pathname] || 'Discover')

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <div className={mobileOpen ? 'sidebar-wrap mobile-visible' : 'sidebar-wrap'}><Sidebar /></div>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X size={19}/> : <Menu size={19}/>}</button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{currentPage}</strong></div>
          <div className="topbar-right"><span className="api-indicator"><i/> API configured</span><div className="top-avatar">D</div></div>
        </header>
        <div className="content-wrap">
          <Routes>
            <Route path="/" element={<Discover/>}/>
            <Route path="/scheduled" element={<Scheduled/>}/>
            <Route path="/saved" element={<Saved/>}/>
            <Route path="/saved/:id" element={<SavedJobDetail/>}/>
          </Routes>
          <footer className="app-footer"><span>JOBSPACE <b>·</b> A quieter way to search.</span><span>Built for your next move.</span></footer>
        </div>
      </main>
    </div>
  )
}
