import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabaseClient } from '../supabaseClient'
import { useAuth } from './AuthContext'
import { LoginForm } from './LoginForm'

export function LoginPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState(null)

  useEffect(() => {
    if (auth.isAuthenticated && auth.redirectPath) {
      navigate(auth.redirectPath, { replace: true })
    }
  }, [auth.isAuthenticated, auth.redirectPath, navigate])

  const handleSubmit = async ({ email, password }) => {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const result = await supabaseClient.auth.signInWithPassword({ email, password })

      if (result.error) {
        throw result.error
      }

      const role =
        result.data.session?.user.app_metadata?.role ??
        result.data.session?.user.user_metadata?.role ??
        null

      if (!role) {
        setErrorMessage('Email or password is incorrect')
        return
      }

      const redirectPath = role === 'librarian' ? '/librarian/dashboard' : '/reader/home'
      navigate(redirectPath)
    } catch (error) {
      setErrorMessage('Email or password is incorrect')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-hero" aria-label="Benefits of the digital library platform">
        <div>
          <span className="badge badge--brand">Sapiens Library</span>
          <h1 className="auth-hero__title">Manage your collection without friction</h1>
          <p className="auth-hero__subtitle">
            Centralize loans, follow up on requests, and deliver curated reader experiences on every device.
          </p>
        </div>

        <ul className="auth-feature-list">
          <li className="auth-feature-item">
            <h3>Automatic metadata</h3>
            <p>Import books, movies, and games by ISBN/UPC and refresh descriptions in minutes.</p>
          </li>
          <li className="auth-feature-item">
            <h3>Secure sync</h3>
            <p>Access your cloud library with granular protection for reader and librarian roles.</p>
          </li>
          <li className="auth-feature-item">
            <h3>Ready-made analytics</h3>
            <p>Review circulation, reservations, and engagement metrics to plan acquisitions with confidence.</p>
          </li>
        </ul>
      </section>

      <section className="auth-panel">
        <div className="auth-card" role="presentation">
          <h2 className="auth-card__title">Sign in to your account</h2>
          <p className="auth-card__subtitle">Use your credentials to keep cataloging and reporting work moving.</p>

          <LoginForm onSubmit={handleSubmit} isSubmitting={isSubmitting} errorMessage={errorMessage} />

          <p className="auth-card__footer small-text">
            Need support? Email <a href="mailto:support@sapiens.com">support@sapiens.com</a>
          </p>
        </div>
      </section>
    </div>
  )
}
