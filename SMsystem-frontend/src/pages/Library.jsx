import { useCallback, useEffect, useState } from 'react'
import { libraryApi, studentsApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageLibrary } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

export default function Library() {
  const { user } = useAuth()
  const canManage = canManageLibrary(user)

  const [books, setBooks] = useState([])
  const [transactions, setTransactions] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')

  const [showAddBook, setShowAddBook] = useState(false)
  const [showIssue, setShowIssue] = useState(false)
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    copies_total: '1',
  })
  const [issueForm, setIssueForm] = useState({ book_id: '', student_id: '', loan_days: '14' })
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [booksRes, txRes] = await Promise.all([
        libraryApi.books(search ? { search } : {}),
        libraryApi.transactions(),
      ])
      setBooks(booksRes.data || [])
      setTransactions(txRes.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(loadData, 250)
    return () => clearTimeout(timer)
  }, [loadData])

  useEffect(() => {
    if (!showIssue) return
    studentsApi.list().then((res) => setStudents(unwrapList(res))).catch(() => {})
  }, [showIssue])

  const handleAddBook = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await libraryApi.createBook({
        ...bookForm,
        copies_total: Number(bookForm.copies_total),
      })
      setShowAddBook(false)
      setBookForm({ title: '', author: '', isbn: '', category: '', copies_total: '1' })
      setMessage('Book added.')
      loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleIssue = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await libraryApi.issue({
        book_id: Number(issueForm.book_id),
        student_id: Number(issueForm.student_id),
        loan_days: Number(issueForm.loan_days),
      })
      setShowIssue(false)
      setIssueForm({ book_id: '', student_id: '', loan_days: '14' })
      setMessage('Book issued.')
      loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleReturn = async (transactionId) => {
    setError('')
    try {
      await libraryApi.returnBook(transactionId)
      setMessage('Book returned.')
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Library</h1>
          <p className="muted">Manage books, issue to students, and track returns.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            className="search-input"
            placeholder="Search books"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {canManage && (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setShowIssue(true)}>
                Issue book
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setShowAddBook(true)}>
                Add book
              </button>
            </>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading library..." />}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && (
        <>
          <h2 className="section-heading">Catalogue</h2>
          {books.length === 0 ? (
            <EmptyState message="No books in the library yet." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Available</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td>{book.title}</td>
                      <td>{book.author || '—'}</td>
                      <td>{book.category || '—'}</td>
                      <td>{book.copies_available}</td>
                      <td>{book.copies_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h2 className="section-heading" style={{ marginTop: '1.5rem' }}>
            Loans
          </h2>
          {transactions.length === 0 ? (
            <EmptyState message="No loans recorded." />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Borrower</th>
                    <th>Borrowed</th>
                    <th>Due</th>
                    <th>Status</th>
                    {canManage && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{tx.book?.title || '—'}</td>
                      <td>
                        {tx.user
                          ? `${tx.user.first_name || ''} ${tx.user.last_name || ''}`.trim() ||
                            tx.user.email
                          : '—'}
                      </td>
                      <td>{tx.borrowed_at?.slice?.(0, 10) || tx.borrowed_at}</td>
                      <td>{tx.due_at?.slice?.(0, 10) || tx.due_at}</td>
                      <td>{tx.status}</td>
                      {canManage && (
                        <td className="row-actions">
                          {tx.status === 'borrowed' && (
                            <button type="button" onClick={() => handleReturn(tx.id)}>
                              Return
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {showAddBook && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Add book</h2>
            <form className="entity-form" onSubmit={handleAddBook}>
              <div className="form-grid">
                <label className="full-width">
                  Title
                  <input
                    value={bookForm.title}
                    onChange={(e) => setBookForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Author
                  <input
                    value={bookForm.author}
                    onChange={(e) => setBookForm((f) => ({ ...f, author: e.target.value }))}
                  />
                </label>
                <label>
                  ISBN
                  <input
                    value={bookForm.isbn}
                    onChange={(e) => setBookForm((f) => ({ ...f, isbn: e.target.value }))}
                  />
                </label>
                <label>
                  Category
                  <input
                    value={bookForm.category}
                    onChange={(e) => setBookForm((f) => ({ ...f, category: e.target.value }))}
                  />
                </label>
                <label>
                  Copies
                  <input
                    type="number"
                    min="1"
                    value={bookForm.copies_total}
                    onChange={(e) => setBookForm((f) => ({ ...f, copies_total: e.target.value }))}
                    required
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddBook(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Add book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showIssue && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Issue book</h2>
            <form className="entity-form" onSubmit={handleIssue}>
              <div className="form-grid">
                <label className="full-width">
                  Book
                  <select
                    value={issueForm.book_id}
                    onChange={(e) => setIssueForm((f) => ({ ...f, book_id: e.target.value }))}
                    required
                  >
                    <option value="">Select book</option>
                    {books
                      .filter((b) => b.copies_available > 0)
                      .map((book) => (
                        <option key={book.id} value={book.id}>
                          {book.title} ({book.copies_available} available)
                        </option>
                      ))}
                  </select>
                </label>
                <label className="full-width">
                  Student
                  <select
                    value={issueForm.student_id}
                    onChange={(e) => setIssueForm((f) => ({ ...f, student_id: e.target.value }))}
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
                  Loan days
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={issueForm.loan_days}
                    onChange={(e) => setIssueForm((f) => ({ ...f, loan_days: e.target.value }))}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowIssue(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Issuing...' : 'Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
