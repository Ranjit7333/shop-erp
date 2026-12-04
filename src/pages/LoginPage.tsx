import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PointerEvent } from 'react'
import './LoginPage.css'

export interface LoginCredentials {
  username: string
}

interface LoginPageProps {
  onLogin: (credentials: LoginCredentials) => void
  authError?: string
}

export function LoginPage({ onLogin, authError = '' }: LoginPageProps) {
  const pageRef = useRef<HTMLElement | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const updateScrollOffset = () => {
      pageRef.current?.style.setProperty(
        '--scroll-offset',
        `${Math.max(-24, -window.scrollY * 0.12)}px`,
      )
    }

    window.addEventListener('scroll', updateScrollOffset, { passive: true })
    updateScrollOffset()
    return () => window.removeEventListener('scroll', updateScrollOffset)
  }, [])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
    const page = event.currentTarget

    page.style.setProperty('--art-tilt-x', `${y * -4}deg`)
    page.style.setProperty('--art-tilt-y', `${x * 7}deg`)
    page.style.setProperty('--card-tilt-x', `${y * -2.5}deg`)
    page.style.setProperty('--card-tilt-y', `${x * 3}deg`)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    const page = event.currentTarget
    page.style.setProperty('--art-tilt-x', '0deg')
    page.style.setProperty('--art-tilt-y', '0deg')
    page.style.setProperty('--card-tilt-x', '0deg')
    page.style.setProperty('--card-tilt-y', '0deg')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const trimmedUsername = username.trim()
    if (!trimmedUsername) {
      setError('Please enter your username.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setIsSubmitting(true)
    window.setTimeout(() => {
      setIsSubmitting(false)
      onLogin({ username: trimmedUsername })
    }, 450)
  }

  return (
    <main
      className="login-page"
      ref={pageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <section className="login-brand-panel" aria-label="Shop ERP Overview">
        <div className="login-brand-glow" aria-hidden="true" />

        <div className="login-brand-content">
          <div className="login-brand-logo">
            <span className="login-logo-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-6 9 6v11a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V9z" />
              </svg>
            </span>
            <div>
              <span className="login-logo-name">Shop ERP</span>
              <span className="login-logo-tag">Retail &amp; Inventory Suite</span>
            </div>
          </div>

          <div className="login-hero-copy">
            <span className="login-pill">One workspace for your business</span>
            <h1>Your store, running in sync.</h1>
            <p>
              Bring sales, stock, and customer relationships together.
            </p>
          </div>

          <div className="login-illustration-wrap">
            <img
              className="login-illustration"
              src="/erp-crm-preview.svg"
              alt="Illustration of a retail store with inventory, sales, and customer management"
            />
          </div>
        </div>

        <div className="login-brand-footer">
          <span>Sales · Inventory · Customer management</span>
        </div>
      </section>

      <section className="login-form-panel" aria-label="Sign in form">
        <div className="login-card">
          <div className="login-card-header">
            <div className="login-mobile-brand">
              <span className="login-logo-mark small" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-6 9 6v11a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V9z" />
                </svg>
              </span>
              <span>Shop ERP</span>
            </div>
            <span className="login-card-kicker">Shop ERP account</span>
            <h2>Welcome back</h2>
            <p>
              Demo mode: any username and password of at least 6 characters work. Your
              username stays saved in this browser.
            </p>
          </div>

          {(error || authError) && (
            <div className="login-alert login-alert-error" role="alert">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 6a1 1 0 012 0v4a1 1 0 11-2 0V6zm1 8a1.25 1.25 0 100-2.5A1.25 1.25 0 0010 14z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{error || authError}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label htmlFor="login-username">Username</label>
              <div className="login-input-wrap">
                <span className="login-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
                  </svg>
                </span>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="4" y="11" width="16" height="9" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C6.48 20 2 12 2 12a21.8 21.8 0 0 1 5.06-6.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c5.52 0 10 8 10 8a21.8 21.8 0 0 1-3.17 4.49" />
                      <path d="M1 1l22 22" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M2 12s4.48-8 10-8 10 8 10 8-4.48 8-10 8-10-8-10-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="login-spinner" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}
