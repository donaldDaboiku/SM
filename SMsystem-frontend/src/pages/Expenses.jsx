import { useCallback, useEffect, useState } from 'react'
import { expensesApi } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageExpenses } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

const CATEGORIES = ['utilities', 'supplies', 'maintenance', 'salary', 'transport', 'other']

function formatMoney(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function Expenses() {
  const { user } = useAuth()
  const canManage = canManageExpenses(user)

  const [expenses, setExpenses] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    title: '',
    category: 'supplies',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
    payment_method: 'bank_transfer',
    reference: '',
    description: '',
  })

  const loadExpenses = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (categoryFilter) params.category = categoryFilter
      const response = await expensesApi.list(params)
      setExpenses(response.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [categoryFilter])

  useEffect(() => {
    loadExpenses()
  }, [loadExpenses])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await expensesApi.create({
        ...form,
        amount: Number(form.amount),
      })
      setShowForm(false)
      setForm({
        title: '',
        category: 'supplies',
        amount: '',
        expense_date: new Date().toISOString().slice(0, 10),
        payment_method: 'bank_transfer',
        reference: '',
        description: '',
      })
      setMessage('Expense recorded.')
      loadExpenses()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Expenses</h1>
          <p className="muted">Track school spending by category and date.</p>
        </div>
        <div className="panel-actions">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
              Record expense
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading expenses..." />}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && expenses.length === 0 && (
        <EmptyState message="No expenses recorded for this period." />
      )}

      {!loading && expenses.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.expense_date?.slice?.(0, 10) || expense.expense_date}</td>
                  <td>{expense.title}</td>
                  <td>{expense.category || '—'}</td>
                  <td>{formatMoney(expense.amount)}</td>
                  <td>{expense.payment_method || '—'}</td>
                  <td>{expense.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Record expense</h2>
            <form className="entity-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="full-width">
                  Title
                  <input
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Amount (NGN)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Date
                  <input
                    type="date"
                    value={form.expense_date}
                    onChange={(e) => setForm((f) => ({ ...f, expense_date: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Payment method
                  <select
                    value={form.payment_method}
                    onChange={(e) => setForm((f) => ({ ...f, payment_method: e.target.value }))}
                  >
                    <option value="bank_transfer">Bank transfer</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </label>
                <label>
                  Reference
                  <input
                    value={form.reference}
                    onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                  />
                </label>
                <label className="full-width">
                  Notes
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
