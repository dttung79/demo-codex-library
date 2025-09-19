import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabaseClient } from '../supabaseClient'

const AuthContext = createContext(undefined)

const roleRedirectMap = {
  reader: '/reader/home',
  librarian: '/librarian/dashboard',
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const loadSession = async () => {
      try {
        const {
          data: { session: initialSession },
        } = await supabaseClient.auth.getSession()

        if (initialSession) {
          setSession(initialSession)
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to restore session', error)
      } finally {
        setStatus('ready')
      }
    }

    loadSession()

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => {
    if (!session) {
      return {
        status,
        isAuthenticated: false,
        user: null,
        role: null,
        accessToken: null,
        redirectPath: null,
      }
    }

    const role = session.user.app_metadata?.role ?? session.user.user_metadata?.role ?? null

    return {
      status,
      isAuthenticated: true,
      user: session.user,
      role,
      accessToken: session.access_token,
      redirectPath: role ? roleRedirectMap[role] ?? '/' : null,
    }
  }, [session, status])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return value
}
