import { useCallback, useEffect, useState } from 'react'
import { parentApi } from '../api/client'
import { EmptyState, LoadingState } from '../components/PageStates'

const PRIORITY_LABELS = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export default function ParentNotices() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await parentApi.notices()
      setNotices(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadNotices()
  }, [loadNotices])

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>School notices</h1>
          <p className="muted">Announcements published for parents and families.</p>
        </div>
      </div>

      {loading && <LoadingState label="Loading notices..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && notices.length === 0 && (
        <EmptyState message="No notices at this time." />
      )}

      {!loading && !error && notices.length > 0 && (
        <div className="notice-list">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className={`notice-card priority-${notice.priority || 'medium'}`}
            >
              <div className="notice-card-header">
                <div>
                  <h2>{notice.title}</h2>
                  <p className="notice-meta">
                    {PRIORITY_LABELS[notice.priority] || notice.priority}
                    {notice.published_at ? ` · ${new Date(notice.published_at).toLocaleDateString()}` : ''}
                  </p>
                </div>
              </div>
              <p>{notice.content}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
