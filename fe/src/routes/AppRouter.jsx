import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../auth/AuthContext'
import { LoginPage } from '../auth/LoginPage'
import { ProtectedRoute } from '../auth/ProtectedRoute'
import { LibrarianDashboard } from '../views/LibrarianDashboard'
import { ReaderHome } from '../views/ReaderHome'

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute allowedRoles={['reader']} />}>
            <Route path="/reader/home" element={<ReaderHome />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['librarian']} />}>
            <Route path="/librarian/dashboard" element={<LibrarianDashboard />} />
          </Route>

          <Route path="*" element={<LoginPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
