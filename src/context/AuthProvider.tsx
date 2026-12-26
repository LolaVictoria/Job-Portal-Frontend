
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import {
  ApiError,
  getCurrentUser,
  login,
  logout,
  type AuthUser,
} from '../lib/api'

type SessionStatus =
  | 'checking'
  | 'authenticated'
  | 'unauthenticated'
  | 'error'

type AuthContextType = {
  user: AuthUser | null
  sessionStatus: SessionStatus
  sessionError: string
  retrySession: () => void
  signIn: (input: { email: string; password: string }) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [sessionStatus, setSessionStatus] =
    useState<SessionStatus>('checking')
  const [sessionError, setSessionError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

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

  const retrySession = useCallback(() => {
    setRetryCount(value => value + 1)
  }, [])

  const signIn = useCallback(
    async (input: { email: string; password: string }) => {
      const authenticatedUser = await login(input)

      setUser(authenticatedUser)
      setSessionError('')
      setSessionStatus('authenticated')
    },
    [],
  )

  const signOut = useCallback(async () => {
    await logout()

    setUser(null)
    setSessionError('')
    setSessionStatus('unauthenticated')
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        sessionStatus,
        sessionError,
        retrySession,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
