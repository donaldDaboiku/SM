import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { subjectsApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageRecords } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

export default function Subjects() {
  const { user } = useAuth()
  const canManage = canManageRecords(user)

  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const loadSubjects = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await subjectsApi.list(search ? { search } : {})
      setSubjects(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(loadSubjects, 250)
    return () => clearTimeout(timer)
  }, [loadSubjects])

  const handleDelete = async (subject) => {
    if (!window.confirm(`Delete subject ${subject.name}?`)) {
      return
    }

    try {
      await subjectsApi.remove(subject.id)
      setSubjects((current) => current.filter((row) => row.id !== subject.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Subjects</h1>
          <p className="muted">Manage subjects offered at your school.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            placeholder="Search subjects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {canManage && (
            <Link to="/subjects/new" className="btn btn-primary">
              Add subject
            </Link>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading subjects..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && subjects.length === 0 && (
        <EmptyState message="No subjects found." />
      )}

      {!loading && !error && subjects.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Type</th>
                <th>Position</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {subjects.map((subject) => (
                <tr key={subject.id}>
                  <td>{subject.code}</td>
                  <td>{subject.name}</td>
                  <td>{subject.type || '—'}</td>
                  <td>{subject.position ?? '—'}</td>
                  {canManage && (
                    <td className="row-actions">
                      <Link to={`/subjects/${subject.id}/edit`}>Edit</Link>
                      <button type="button" className="action-danger" onClick={() => handleDelete(subject)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
