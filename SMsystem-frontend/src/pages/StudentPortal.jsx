import { useCallback, useEffect, useState } from 'react'
import { studentApi } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { EmptyState, LoadingState } from '../components/PageStates'

const TABS = ['overview', 'attendance', 'results', 'fees', 'library', 'notices', 'timetable']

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

export default function StudentPortal() {
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [profile, setProfile] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [results, setResults] = useState([])
  const [payments, setPayments] = useState([])
  const [loans, setLoans] = useState([])
  const [notices, setNotices] = useState([])
  const [timetable, setTimetable] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await studentApi.profile()
      setProfile(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadTabData = useCallback(async () => {
    setError('')
    try {
      if (tab === 'attendance') {
        const res = await studentApi.attendance()
        setAttendance(res.data || [])
      }
      if (tab === 'results') {
        const res = await studentApi.results()
        setResults(res.data || [])
      }
      if (tab === 'fees') {
        const res = await studentApi.payments()
        setPayments(Array.isArray(res.data) ? res.data : [])
      }
      if (tab === 'library') {
        const res = await studentApi.library()
        setLoans(res.data || [])
      }
      if (tab === 'notices') {
        const res = await studentApi.notices()
        setNotices(res.data || [])
      }
      if (tab === 'timetable') {
        const res = await studentApi.timetable()
        setTimetable(res.data || [])
      }
    } catch (err) {
      setError(err.message)
    }
  }, [tab])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  useEffect(() => {
    if (tab !== 'overview') {
      loadTabData()
    }
  }, [tab, loadTabData])

  const downloadReceipt = async (payment) => {
    setError('')
    try {
      const response = await studentApi.receipt(payment.id, 'pdf')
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

  const firstName = user?.first_name || user?.name?.split(' ')?.[0]

  if (loading) {
    return (
      <section className="panel">
        <LoadingState label="Loading your portal..." />
      </section>
    )
  }

  return (
    <section className="panel">
      <div className="dashboard-hero">
        <h1>Hello{firstName ? `, ${firstName}` : ''}</h1>
        <p className="muted">
          {profile?.admission_number} · {profile?.class || 'No class'}
        </p>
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
        {tab === 'overview' && profile && (
          <div className="stat-grid">
            <article className="stat-card">
              <span className="stat-label">Attendance rate</span>
              <strong>
                {profile.attendance_summary?.rate != null
                  ? `${profile.attendance_summary.rate}%`
                  : '—'}
              </strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Outstanding fees</span>
              <strong>{formatMoney(profile.outstanding_fees || 0)}</strong>
            </article>
            <article className="stat-card">
              <span className="stat-label">Library loans</span>
              <strong>{profile.active_library_loans ?? 0}</strong>
            </article>
          </div>
        )}

        {tab === 'attendance' &&
          (attendance.length === 0 ? (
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
          ))}

        {tab === 'results' &&
          (results.length === 0 ? (
            <EmptyState message="No results yet." />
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
          ))}

        {tab === 'fees' &&
          (payments.length === 0 ? (
            <EmptyState message="No fee invoices." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Description</th>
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
          ))}

        {tab === 'library' &&
          (loans.length === 0 ? (
            <EmptyState message="No library books on loan." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Author</th>
                    <th>Borrowed</th>
                    <th>Due</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan) => (
                    <tr key={loan.id}>
                      <td>{loan.book_title}</td>
                      <td>{loan.book_author || '—'}</td>
                      <td>{loan.borrowed_at}</td>
                      <td>{loan.due_at}</td>
                      <td>{loan.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

        {tab === 'notices' &&
          (notices.length === 0 ? (
            <EmptyState message="No notices." />
          ) : (
            <div className="notice-list">
              {notices.map((notice) => (
                <article key={notice.id} className="notice-card">
                  <h2>{notice.title}</h2>
                  <p className="notice-meta">{notice.content}</p>
                </article>
              ))}
            </div>
          ))}

        {tab === 'timetable' &&
          (timetable.length === 0 ? (
            <EmptyState message="No timetable published for your class yet." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Subject</th>
                    <th>Teacher</th>
                    <th>Room</th>
                  </tr>
                </thead>
                <tbody>
                  {timetable.map((slot) => (
                    <tr key={slot.id}>
                      <td>{slot.day_of_week}</td>
                      <td>
                        {slot.start_time} – {slot.end_time}
                      </td>
                      <td>{slot.subject || '—'}</td>
                      <td>{slot.teacher || '—'}</td>
                      <td>{slot.room_number || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </div>
    </section>
  )
}
