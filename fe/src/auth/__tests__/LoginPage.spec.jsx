import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { LoginPage } from '../LoginPage'
import { AuthProvider } from '../AuthContext'

vi.mock('../../supabaseClient', () => {
  const signInWithPassword = vi.fn()

  return {
    supabaseClient: {
      auth: {
        signInWithPassword,
        getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
        onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      },
    },
  }
})

const { supabaseClient } = await import('../../supabaseClient')

describe('LoginPage', () => {
  const renderWithRouter = (initialEntries = ['/login']) => {
    const router = createMemoryRouter(
      [
        {
          path: '/login',
          element: (
            <AuthProvider>
              <LoginPage />
            </AuthProvider>
          ),
        },
        { path: '/reader/home', element: <div>Reader Dashboard</div> },
        { path: '/librarian/dashboard', element: <div>Librarian Dashboard</div> },
      ],
      { initialEntries },
    )

    render(<RouterProvider router={router} />)

    return router
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows inline error for failed login', async () => {
    supabaseClient.auth.signInWithPassword.mockResolvedValue({ error: new Error('Invalid') })

    renderWithRouter()

    await userEvent.type(screen.getByLabelText(/email/i), 'reader@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'WrongPass')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Email or password is incorrect')
    })
  })

  it('redirects reader to reader home after success', async () => {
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

    const router = renderWithRouter()

    await userEvent.type(screen.getByLabelText(/email/i), 'reader@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'Secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/reader/home')
    })
  })

  it('redirects librarian to dashboard after success', async () => {
    supabaseClient.auth.signInWithPassword.mockResolvedValue({
      data: {
        session: {
          user: {
            app_metadata: {
              role: 'librarian',
            },
          },
        },
      },
      error: null,
    })

    const router = renderWithRouter()

    await userEvent.type(screen.getByLabelText(/email/i), 'librarian@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'Secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/librarian/dashboard')
    })
  })
})
