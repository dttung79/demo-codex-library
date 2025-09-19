import { renderHook, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '../AuthContext'

vi.mock('../../supabaseClient', () => ({
  supabaseClient: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
  },
}))

const { supabaseClient } = await import('../../supabaseClient')

describe('AuthContext', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('exposes unauthenticated state when no session', async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    })

    await waitFor(() => {
      expect(result.current.status).toBe('ready')
    })

    expect(result.current.isAuthenticated).toBe(false)
  })

  it('provides role redirect path when session has role', async () => {
    const session = {
      access_token: 'token',
      user: {
        app_metadata: {
          role: 'reader',
        },
      },
    }

    supabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session } })

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    expect(result.current.redirectPath).toBe('/reader/home')
  })
})
