
import { Navigate, Outlet } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'

import { useAuth } from '../../context/AuthProvider'

export default function ProtectedRoute() {
  const {
    user,
    sessionStatus,
    sessionError,
    retrySession,
  } = useAuth()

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
            onClick={retrySession}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#167a67] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#105f51]"
          >
            Try again <RefreshCw size={15} />
          </button>
        </div>
      </div>
    )
  }

  if (sessionStatus === 'unauthenticated' || !user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
