import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { parentApi } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { EmptyState, LoadingState } from '../components/PageStates'

function formatMoney(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function ParentDashboard() {
  const { user } = useAuth()
  const [children, setChildren] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    parentApi
      .children()
      .then((res) => setChildren(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const firstName = user?.first_name || user?.name?.split(' ')?.[0]

  return (
    <section className="panel">
      <div className="dashboard-hero">
        <h1>Welcome{firstName ? `, ${firstName}` : ''}</h1>
        <p className="muted">View your children&apos;s attendance, results, and school fees.</p>
      </div>

      {loading && <LoadingState label="Loading your children..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && children.length === 0 && (
        <EmptyState message="No children are linked to your account yet. Contact the school office." />
      )}

      {!loading && !error && children.length > 0 && (
        <div>
          <h2 className="section-heading">Your children</h2>
          <div className="child-grid">
            {children.map((child) => (
              <article key={child.id} className="child-card">
                <h3>{child.full_name}</h3>
                <p className="child-card-meta">
                  {child.admission_number} · {child.class || 'No class'}
                </p>
                <Link to={`/parent/children/${child.id}`} className="btn btn-primary">
                  View details
                </Link>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
