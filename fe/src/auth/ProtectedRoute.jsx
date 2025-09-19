import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function ProtectedRoute({ allowedRoles }) {
  const auth = useAuth()

  if (auth.status === 'loading') {
    return <div aria-live="polite">Checking authentication…</div>
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && auth.role && !allowedRoles.includes(auth.role)) {
    const redirectPath = auth.role === 'librarian' ? '/librarian/dashboard' : '/reader/home'
    return <Navigate to={redirectPath} replace />
  }

  return <Outlet />
}
