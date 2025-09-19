import { act } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppRouter } from '../../routes/AppRouter'

const createSubscription = (callback) => ({
  data: {
    subscription: {
      unsubscribe: () => {
        if (callback) {
          callback = null
        }
      },
    },
  },
})

vi.mock('../../supabaseClient', () => ({
  supabaseClient: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockImplementation((callback) => createSubscription(callback)),
      signInWithPassword: vi.fn(),
    },
  },
}))

const { supabaseClient } = await import('../../supabaseClient')

describe('Session persistence', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.history.replaceState({}, '', '/login')
  })

  it('keeps user signed in after router remount', async () => {
    const session = {
      access_token: 'token',
      user: {
        app_metadata: {
          role: 'librarian',
        },
      },
    }

    supabaseClient.auth.signInWithPassword.mockResolvedValue({
      data: { session },
      error: null,
    })

    const { unmount } = render(<AppRouter />)

    await userEvent.type(screen.getByLabelText(/email/i), 'librarian@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'Secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    supabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session } })

    const [[stateChangeHandler]] = supabaseClient.auth.onAuthStateChange.mock.calls

    await act(async () => {
      stateChangeHandler('SIGNED_IN', session)
    })

    await waitFor(() => {
      expect(window.location.pathname).toBe('/librarian/dashboard')
    })

    unmount()

    supabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session } })

    render(<AppRouter />)

    await waitFor(() => {
      expect(window.location.pathname).toBe('/librarian/dashboard')
    })

    expect(await screen.findByText(/library operations in a single dashboard/i)).toBeInTheDocument()
  })
})
