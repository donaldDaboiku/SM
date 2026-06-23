import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { noticesApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageNotices } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

const PRIORITY_LABELS = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export default function Notices() {
  const { user } = useAuth()
  const canManage = canManageNotices(user)

  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const loadNotices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = { active_only: '1' }
      if (search) params.search = search
      if (typeFilter) params.type = typeFilter
      const response = await noticesApi.list(params)
      setNotices(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search, typeFilter])

  useEffect(() => {
    const timer = setTimeout(loadNotices, 250)
    return () => clearTimeout(timer)
  }, [loadNotices])

  const handleDelete = async (notice) => {
    if (!window.confirm(`Delete notice "${notice.title}"?`)) return
    try {
      await noticesApi.remove(notice.id)
      setNotices((current) => current.filter((row) => row.id !== notice.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Notices</h1>
          <p className="muted">School announcements and updates.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            placeholder="Search notices"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {canManage && (
            <Link to="/notices/new" className="btn btn-primary">
              Post notice
            </Link>
          )}
        </div>
      </div>

      <div className="attendance-filters form-grid">
        <label>
          Type
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            <option value="general">General</option>
            <option value="academic">Academic</option>
            <option value="event">Event</option>
            <option value="holiday">Holiday</option>
            <option value="emergency">Emergency</option>
            <option value="exam">Exam</option>
            <option value="fee">Fee</option>
          </select>
        </label>
      </div>

      {loading && <LoadingState label="Loading notices..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && notices.length === 0 && (
        <EmptyState message="No active notices found." />
      )}

      {!loading && !error && notices.length > 0 && (
        <div className="notice-list">
          {notices.map((notice) => (
            <article key={notice.id} className={`notice-card priority-${notice.priority}`}>
              <div className="notice-card-header">
                <div>
                  <h2>{notice.title}</h2>
                  <p className="notice-meta">
                    {notice.type} · {PRIORITY_LABELS[notice.priority] || notice.priority}
                    {notice.publisher?.name ? ` · ${notice.publisher.name}` : ''}
                  </p>
                </div>
                {canManage && (
                  <div className="row-actions">
                    <Link to={`/notices/${notice.id}/edit`}>Edit</Link>
                    <button type="button" className="action-danger" onClick={() => handleDelete(notice)}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
              <p>{notice.short_content || notice.content}</p>
              {notice.expires_at && (
                <p className="muted notice-expiry">
                  Expires {new Date(notice.expires_at).toLocaleDateString()}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
