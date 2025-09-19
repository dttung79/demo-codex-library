import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { ProtectedRoute } from '../../auth/ProtectedRoute.jsx'
import { AuthProvider } from '../../auth/AuthContext'

vi.mock('../../supabaseClient', () => ({
  supabaseClient: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
  },
}))

const { supabaseClient } = await import('../../supabaseClient')

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const renderRoute = ({ session = null } = {}) => {
    supabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session } })

    const router = createMemoryRouter(
      [
        {
          element: (
            <AuthProvider>
              <ProtectedRoute allowedRoles={['reader']} />
            </AuthProvider>
          ),
          children: [{ path: '/reader/home', element: <div>Reader Zone</div> }],
        },
        { path: '/login', element: <div>Login Page</div> },
      ],
      { initialEntries: ['/reader/home'] },
    )

    render(<RouterProvider router={router} />)

    return router
  }

  it('redirects to login when unauthenticated', async () => {
    const router = renderRoute()

    await screen.findByText('Login Page')
    expect(router.state.location.pathname).toBe('/login')
  })

  it('allows reader role to proceed', async () => {
    const router = renderRoute({
      session: {
        access_token: 'token',
        user: {
          app_metadata: {
            role: 'reader',
          },
        },
      },
    })

    await screen.findByText('Reader Zone')
    expect(router.state.location.pathname).toBe('/reader/home')
  })
})
