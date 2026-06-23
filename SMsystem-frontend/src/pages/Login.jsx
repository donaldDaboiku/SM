import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getHomePath } from '../utils/permissions'

const DEMO_ACCOUNTS = [
  { email: 'admin@demo.com', label: 'Admin' },
  { email: 'principal@demo.com', label: 'Principal' },
  { email: 'teacher@demo.com', label: 'Teacher' },
  { email: 'accountant@demo.com', label: 'Accountant' },
  { email: 'librarian@demo.com', label: 'Librarian' },
  { email: 'staff@demo.com', label: 'Staff' },
  { email: 'parent@demo.com', label: 'Parent portal' },
  { email: 'chidi@demo.com', label: 'Student portal' },
]

const DEMO_PASSWORD = 'password'

export default function Login() {
  const { login, isAuthenticated, loading, user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!loading && isAuthenticated) {
    return <Navigate to={getHomePath(user)} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const response = await login(email.trim(), password)
      navigate(getHomePath(response.user), { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-brand-inner">
          <span className="auth-brand-badge">School ERP</span>
          <h1>Manage your school in one place</h1>
          <p>
            Students, attendance, assessments, fees, and notices — everything your
            admin team needs, in a clean dashboard.
          </p>
          <div className="auth-brand-features">
            <div className="auth-brand-feature">
              <span className="auth-brand-feature-dot" />
              Student & teacher records
            </div>
            <div className="auth-brand-feature">
              <span className="auth-brand-feature-dot" />
              Attendance & exam results
            </div>
            <div className="auth-brand-feature">
              <span className="auth-brand-feature-dot" />
              Fee invoices & PDF receipts
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div>
            <h2>Welcome back</h2>
            <p className="muted">Sign in to your school dashboard.</p>
          </div>

          <div className="info-box login-hint">
            <strong>Demo accounts</strong>
            <p className="muted">
              Password for all: <code>{DEMO_PASSWORD}</code>
              {' · '}
              Run <code>php artisan db:seed --class=DevDataSeeder</code> if logins fail.
            </p>
            <div className="demo-login-buttons">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fillDemo(account.email)}
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.com"
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
