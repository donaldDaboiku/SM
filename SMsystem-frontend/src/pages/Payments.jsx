import { useCallback, useEffect, useState } from 'react'
import { paymentsApi, studentsApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManagePayments } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

const STATUS_LABELS = {
  pending: 'Pending',
  partial: 'Partial',
  paid: 'Paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
}

function formatMoney(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function Payments() {
  const { user } = useAuth()
  const canManage = canManagePayments(user)

  const [payments, setPayments] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [showInvoiceForm, setShowInvoiceForm] = useState(false)
  const [students, setStudents] = useState([])
  const [invoiceForm, setInvoiceForm] = useState({
    student_id: '',
    payment_type: 'tuition',
    description: '',
    amount: '',
    due_date: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const [recordingPayment, setRecordingPayment] = useState(null)
  const [recordForm, setRecordForm] = useState({
    amount: '',
    payment_method: 'bank_transfer',
    transaction_id: '',
    send_confirmation: true,
    guardian_email: '',
  })

  const loadPayments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (statusFilter) params.status = statusFilter
      const response = await paymentsApi.list(params)
      setPayments(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    loadPayments()
  }, [loadPayments])

  useEffect(() => {
    if (!showInvoiceForm) return
    studentsApi.list().then((res) => setStudents(unwrapList(res))).catch(() => {})
  }, [showInvoiceForm])

  const handleCreateInvoice = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await paymentsApi.create({
        ...invoiceForm,
        amount: Number(invoiceForm.amount),
      })
      setShowInvoiceForm(false)
      setInvoiceForm({
        student_id: '',
        payment_type: 'tuition',
        description: '',
        amount: '',
        due_date: '',
      })
      setMessage('Invoice created.')
      loadPayments()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRecordPayment = async (event) => {
    event.preventDefault()
    if (!recordingPayment) return

    setSubmitting(true)
    setError('')
    try {
      const response = await paymentsApi.record(recordingPayment.id, {
        amount: Number(recordForm.amount),
        payment_method: recordForm.payment_method,
        transaction_id: recordForm.transaction_id || undefined,
        send_confirmation: recordForm.send_confirmation,
        guardian_email: recordForm.guardian_email || undefined,
      })
      setRecordingPayment(null)
      setRecordForm({
        amount: '',
        payment_method: 'bank_transfer',
        transaction_id: '',
        send_confirmation: true,
        guardian_email: '',
      })
      const receiptMsg = response.receipt_email?.message
      setMessage(
        receiptMsg ? `Payment recorded. ${receiptMsg}` : response.message || 'Payment recorded.'
      )
      loadPayments()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const openRecordModal = (payment) => {
    setRecordingPayment(payment)
    setRecordForm({
      amount: String(payment.balance),
      payment_method: 'bank_transfer',
      transaction_id: '',
      send_confirmation: true,
      guardian_email: '',
    })
  }

  const downloadReceipt = async (payment) => {
    setError('')
    try {
      const response = await paymentsApi.receipt(payment.id, 'pdf')
      const buffer = await response.arrayBuffer()
      const contentType = response.headers.get('content-type') || ''

      if (!response.ok || !contentType.includes('application/pdf')) {
        let message = 'Could not download receipt'
        try {
          const data = JSON.parse(new TextDecoder().decode(buffer))
          message = data.message || message
        } catch {
          if (!response.ok) {
            message = `Receipt download failed (${response.status})`
          }
        }
        throw new Error(message)
      }

      const blob = new Blob([buffer], { type: 'application/pdf' })
      const fileName = `receipt-${payment.receipt_number || payment.id}.pdf`
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.rel = 'noopener'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      setError(err.message)
    }
  }

  const resendReceipt = async (payment) => {
    setError('')
    setMessage('')
    try {
      const response = await paymentsApi.sendReceipt(payment.id)
      setMessage(response.message || 'Receipt sent.')
    } catch (err) {
      setError(err.message)
    }
  }

  const sendReminders = async () => {
    setError('')
    setMessage('')
    try {
      const response = await paymentsApi.sendReminders({ days_ahead: 7 })
      setMessage(response.message || 'Reminders sent.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Payments</h1>
          <p className="muted">Manage student fee invoices and record payments.</p>
        </div>
        <div className="panel-actions">
          {canManage && (
            <>
              <button type="button" className="btn btn-secondary" onClick={sendReminders}>
                Send fee reminders
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setShowInvoiceForm(true)}>
                Create invoice
              </button>
            </>
          )}
        </div>
      </div>

      <div className="attendance-filters form-grid">
        <label>
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </label>
      </div>

      {loading && <LoadingState label="Loading payments..." />}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && !error && payments.length === 0 && (
        <EmptyState message="No invoices found." />
      )}

      {!loading && payments.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Student</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Due</th>
                <th>Status</th>
                <th>Receipt</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.invoice_number}</td>
                  <td>{payment.student?.full_name || '—'}</td>
                  <td>{payment.description}</td>
                  <td>{formatMoney(payment.amount)}</td>
                  <td>{formatMoney(payment.amount_paid)}</td>
                  <td>{formatMoney(payment.balance)}</td>
                  <td>{payment.due_date || '—'}</td>
                  <td>
                    <span className={`status-chip status-${payment.status}`}>
                      {STATUS_LABELS[payment.status] || payment.status}
                    </span>
                  </td>
                  <td>{payment.receipt_number || '—'}</td>
                  {canManage && (
                    <td className="row-actions">
                      {payment.status !== 'paid' && (
                        <button type="button" onClick={() => openRecordModal(payment)}>
                          Record payment
                        </button>
                      )}
                      {payment.receipt_number && (
                        <>
                          <button type="button" onClick={() => downloadReceipt(payment)}>
                            Receipt
                          </button>
                          <button type="button" onClick={() => resendReceipt(payment)}>
                            Email receipt
                          </button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showInvoiceForm && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Create invoice</h2>
            <form className="entity-form" onSubmit={handleCreateInvoice}>
              <div className="form-grid">
                <label>
                  Student
                  <select
                    value={invoiceForm.student_id}
                    onChange={(e) =>
                      setInvoiceForm((f) => ({ ...f, student_id: e.target.value }))
                    }
                    required
                  >
                    <option value="">Select student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.full_name} ({student.admission_number})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Fee type
                  <select
                    value={invoiceForm.payment_type}
                    onChange={(e) =>
                      setInvoiceForm((f) => ({ ...f, payment_type: e.target.value }))
                    }
                  >
                    <option value="tuition">Tuition</option>
                    <option value="exam">Exam</option>
                    <option value="uniform">Uniform</option>
                    <option value="transport">Transport</option>
                    <option value="library">Library</option>
                    <option value="sports">Sports</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="full-width">
                  Description
                  <input
                    value={invoiceForm.description}
                    onChange={(e) =>
                      setInvoiceForm((f) => ({ ...f, description: e.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Amount (₦)
                  <input
                    type="number"
                    min="1"
                    value={invoiceForm.amount}
                    onChange={(e) => setInvoiceForm((f) => ({ ...f, amount: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Due date
                  <input
                    type="date"
                    value={invoiceForm.due_date}
                    onChange={(e) => setInvoiceForm((f) => ({ ...f, due_date: e.target.value }))}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowInvoiceForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {recordingPayment && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Record payment</h2>
            <p className="muted">
              {recordingPayment.invoice_number} · Balance {formatMoney(recordingPayment.balance)}
            </p>
            <form className="entity-form" onSubmit={handleRecordPayment}>
              <div className="form-grid">
                <label>
                  Amount (₦)
                  <input
                    type="number"
                    min="0.01"
                    max={recordingPayment.balance}
                    step="0.01"
                    value={recordForm.amount}
                    onChange={(e) => setRecordForm((f) => ({ ...f, amount: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Payment method
                  <select
                    value={recordForm.payment_method}
                    onChange={(e) =>
                      setRecordForm((f) => ({ ...f, payment_method: e.target.value }))
                    }
                  >
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank transfer</option>
                    <option value="cheque">Cheque</option>
                    <option value="card">Card</option>
                    <option value="mobile_money">Mobile money</option>
                  </select>
                </label>
                <label>
                  Transaction ID
                  <input
                    value={recordForm.transaction_id}
                    onChange={(e) =>
                      setRecordForm((f) => ({ ...f, transaction_id: e.target.value }))
                    }
                    placeholder="Optional"
                  />
                </label>
                <label>
                  Guardian email (if no parent on file)
                  <input
                    type="email"
                    value={recordForm.guardian_email}
                    onChange={(e) =>
                      setRecordForm((f) => ({ ...f, guardian_email: e.target.value }))
                    }
                    placeholder="parent@example.com"
                  />
                </label>
                <label className="checkbox-field full-width">
                  <input
                    type="checkbox"
                    checked={recordForm.send_confirmation}
                    onChange={(e) =>
                      setRecordForm((f) => ({ ...f, send_confirmation: e.target.checked }))
                    }
                  />
                  Email PDF receipt to parent/guardian
                </label>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRecordingPayment(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Record payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
