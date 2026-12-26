import { Route, Routes, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import Discover from './pages/Discover'
import Scheduled from './pages/Scheduled'
import PersonalAlerts from './pages/PersonalAlerts'
import Saved from './pages/Saved'
import SavedJobDetail from './pages/SavedJobDetail'

import ProtectedRoute from './components/auth/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Discover />} />
          <Route path="/scheduled" element={<Scheduled />} />
          <Route path="/personal-alerts" element={<PersonalAlerts />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/saved/:id" element={<SavedJobDetail />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App