import { act } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppRouter } from '../AppRouter'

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

describe('AppRouter integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.history.replaceState({}, '', '/login')
  })

  it('redirects to reader home after login success', async () => {
    supabaseClient.auth.signInWithPassword.mockResolvedValue({
      data: {
        session: {
          user: {
            app_metadata: {
              role: 'reader',
            },
          },
        },
      },
      error: null,
    })

    render(<AppRouter />)

    await userEvent.type(screen.getByLabelText(/email/i), 'reader@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'Secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    const session = {
      access_token: 'token',
      user: {
        app_metadata: {
          role: 'reader',
        },
      },
    }

    supabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session } })

    const [[stateChangeHandler]] = supabaseClient.auth.onAuthStateChange.mock.calls

    await act(async () => {
      stateChangeHandler('SIGNED_IN', session)
    })

    await waitFor(() => {
      expect(window.location.pathname).toBe('/reader/home')
    })

    expect(await screen.findByText(/welcome back to your digital library/i)).toBeInTheDocument()
  })
})
