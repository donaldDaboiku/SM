import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { financeApi } from '../api/client'
import { LoadingState } from '../components/PageStates'

function formatMoney(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function monthStart() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export default function FinanceReports() {
  const [summary, setSummary] = useState(null)
  const [from, setFrom] = useState(monthStart())
  const [to, setTo] = useState(today())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSummary = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await financeApi.summary({ from, to })
      setSummary(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [from, to])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Finance overview</h1>
          <p className="muted">Fee income vs expenses for the selected period.</p>
        </div>
        <div className="panel-actions">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="button" className="btn btn-secondary" onClick={loadSummary}>
            Refresh
          </button>
        </div>
      </div>

      {loading && <LoadingState label="Loading finance summary..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && summary && (
        <>
          <div className="stat-grid">
            <article className="stat-card">
              <span className="stat-label">Fee income</span>
              <strong>{formatMoney(summary.fee_income)}</strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Expenses</span>
              <strong>{formatMoney(summary.total_expenses)}</strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Net balance</span>
              <strong className={summary.net_balance >= 0 ? 'text-success' : 'text-danger'}>
                {formatMoney(summary.net_balance)}
              </strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Pending fees</span>
              <strong>{formatMoney(summary.pending_fees)}</strong>
            </article>
          </div>

          <div className="finance-grid">
            <div className="info-box">
              <h2>Expenses by category</h2>
              {summary.expense_by_category?.length ? (
                <ul className="demo-list">
                  {summary.expense_by_category.map((row) => (
                    <li key={row.category}>
                      <strong>{row.category}</strong> — {formatMoney(row.total)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No expenses in this period.</p>
              )}
            </div>

            <div className="info-box">
              <h2>Low stock alerts</h2>
              {summary.low_stock_items?.length ? (
                <ul className="demo-list">
                  {summary.low_stock_items.map((item) => (
                    <li key={item.id}>
                      <strong>{item.name}</strong> — {item.quantity} left (reorder at {item.reorder_level})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No low-stock items.</p>
              )}
            </div>
          </div>

          <div className="quick-links" style={{ marginTop: '1.5rem' }}>
            <Link to="/payments" className="quick-link">
              <span>Payments & invoices</span>
            </Link>
            <Link to="/expenses" className="quick-link">
              <span>Manage expenses</span>
            </Link>
            <Link to="/inventory" className="quick-link">
              <span>View inventory</span>
            </Link>
          </div>
        </>
      )}
    </section>
  )
}
