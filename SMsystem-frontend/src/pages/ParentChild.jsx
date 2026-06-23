import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { parentApi } from '../api/client'
import { EmptyState, LoadingState } from '../components/PageStates'

const TABS = ['overview', 'attendance', 'results', 'fees']

const STATUS_LABELS = {
  pending: 'Pending',
  partial: 'Partial',
  paid: 'Paid',
  overdue: 'Overdue',
}

function formatMoney(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function ParentChild() {
  const { studentId } = useParams()
  const [tab, setTab] = useState('overview')
  const [child, setChild] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [results, setResults] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadChild = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await parentApi.child(studentId)
      setChild(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [studentId])

  const loadTabData = useCallback(async () => {
    if (!studentId) return
    setError('')
    try {
      if (tab === 'attendance') {
        const res = await parentApi.attendance(studentId)
        setAttendance(res.data || [])
      }
      if (tab === 'results') {
        const res = await parentApi.results(studentId)
        setResults(res.data || [])
      }
      if (tab === 'fees') {
        const res = await parentApi.payments(studentId)
        setPayments(Array.isArray(res.data) ? res.data : [])
      }
    } catch (err) {
      setError(err.message)
    }
  }, [studentId, tab])

  useEffect(() => {
    loadChild()
  }, [loadChild])

  useEffect(() => {
    if (tab !== 'overview') {
      loadTabData()
    }
  }, [tab, loadTabData])

  const downloadReceipt = async (payment) => {
    setError('')
    try {
      const response = await parentApi.receipt(payment.id, 'pdf')
      const buffer = await response.arrayBuffer()
      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || !contentType.includes('application/pdf')) {
        throw new Error('Could not download receipt')
      }
      const blob = new Blob([buffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `receipt-${payment.receipt_number || payment.id}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <section className="panel">
        <LoadingState label="Loading child details..." />
      </section>
    )
  }

  if (error && !child) {
    return (
      <section className="panel">
        <div className="alert alert-error">{error}</div>
      </section>
    )
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>{child?.full_name}</h1>
          <p className="muted">
            {child?.admission_number} · {child?.class || 'No class assigned'}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tab-bar">
        {TABS.map((key) => (
          <button
            key={key}
            type="button"
            className={`tab-btn${tab === key ? ' active' : ''}`}
            onClick={() => setTab(key)}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {tab === 'overview' && child && (
          <div className="stat-grid">
            <article className="stat-card">
              <span className="stat-label">Attendance rate</span>
              <strong>
                {child.attendance_summary?.rate != null
                  ? `${child.attendance_summary.rate}%`
                  : '—'}
              </strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Days present</span>
              <strong>
                {child.attendance_summary?.present_days ?? 0} /{' '}
                {child.attendance_summary?.total_days ?? 0}
              </strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Outstanding fees</span>
              <strong>{formatMoney(child.outstanding_fees || 0)}</strong>
            </article>
          </div>
        )}

        {tab === 'attendance' && (
          <>
            {attendance.length === 0 ? (
              <EmptyState message="No attendance records yet." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((row) => (
                      <tr key={row.id}>
                        <td>{row.date}</td>
                        <td>{row.status}</td>
                        <td>{row.reason || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'results' && (
          <>
            {results.length === 0 ? (
              <EmptyState message="No results published yet." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Assessment</th>
                      <th>Score</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((row) => (
                      <tr key={row.id}>
                        <td>{row.subject || '—'}</td>
                        <td>{row.assessment || '—'}</td>
                        <td>
                          {row.marks_obtained}/{row.total_marks} ({row.percentage}%)
                        </td>
                        <td>
                          {row.grade ? <span className="grade-chip">{row.grade}</span> : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'fees' && (
          <>
            {payments.length === 0 ? (
              <EmptyState message="No fee invoices on record." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Paid</th>
                      <th>Balance</th>
                      <th>Status</th>
                      <th>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>{payment.invoice_number}</td>
                        <td>{payment.description}</td>
                        <td>{formatMoney(payment.amount)}</td>
                        <td>{formatMoney(payment.amount_paid)}</td>
                        <td>{formatMoney(payment.balance)}</td>
                        <td>
                          <span className={`status-chip status-${payment.status}`}>
                            {STATUS_LABELS[payment.status] || payment.status}
                          </span>
                        </td>
                        <td>
                          {payment.receipt_number ? (
                            <button type="button" onClick={() => downloadReceipt(payment)}>
                              Download
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
