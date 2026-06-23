import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { classroomsApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageRecords } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

export default function Classes() {
  const { user } = useAuth()
  const canManage = canManageRecords(user)

  const [classrooms, setClassrooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const loadClassrooms = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await classroomsApi.list(search ? { search } : {})
      setClassrooms(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(loadClassrooms, 250)
    return () => clearTimeout(timer)
  }, [loadClassrooms])

  const handleDelete = async (classroom) => {
    if (!window.confirm(`Delete class ${classroom.name}?`)) {
      return
    }

    try {
      await classroomsApi.remove(classroom.id)
      setClassrooms((current) => current.filter((row) => row.id !== classroom.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Classes</h1>
          <p className="muted">Manage classrooms and class assignments.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            placeholder="Search classes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {canManage && (
            <Link to="/classes/new" className="btn btn-primary">
              Add class
            </Link>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading classes..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && classrooms.length === 0 && (
        <EmptyState message="No classes found." />
      )}

      {!loading && !error && classrooms.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Level</th>
                <th>Session</th>
                <th>Students</th>
                <th>Class teacher</th>
                <th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {classrooms.map((classroom) => (
                <tr key={classroom.id}>
                  <td>{classroom.code}</td>
                  <td>{classroom.name}</td>
                  <td>{classroom.class_level?.name || '—'}</td>
                  <td>{classroom.academic_session?.name || '—'}</td>
                  <td>
                    {classroom.student_count ?? 0}
                    {classroom.capacity ? ` / ${classroom.capacity}` : ''}
                  </td>
                  <td>{classroom.class_teacher?.name || '—'}</td>
                  <td>{classroom.status}</td>
                  {canManage && (
                    <td className="row-actions">
                      <Link to={`/classes/${classroom.id}/edit`}>Edit</Link>
                      <button type="button" className="action-danger" onClick={() => handleDelete(classroom)}>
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
