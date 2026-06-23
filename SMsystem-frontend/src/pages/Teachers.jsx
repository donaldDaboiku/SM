import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { teachersApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageRecords } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

export default function Teachers() {
  const { user } = useAuth()
  const canManage = canManageRecords(user)

  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const loadTeachers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await teachersApi.list(search ? { search } : {})
      setTeachers(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(loadTeachers, 250)
    return () => clearTimeout(timer)
  }, [loadTeachers])

  const handleDelete = async (teacher) => {
    if (!window.confirm(`Delete ${teacher.full_name}?`)) {
      return
    }

    try {
      await teachersApi.remove(teacher.id)
      setTeachers((current) => current.filter((row) => row.id !== teacher.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Teachers</h1>
          <p className="muted">Manage teaching staff for your school.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            placeholder="Search teachers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {canManage && (
            <Link to="/teachers/new" className="btn btn-primary">
              Add teacher
            </Link>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading teachers..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && teachers.length === 0 && (
        <EmptyState message="No teachers found." />
      )}

      {!loading && !error && teachers.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Staff ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Employment</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {teachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td>{teacher.teacher_id}</td>
                  <td>{teacher.full_name}</td>
                  <td>{teacher.email}</td>
                  <td>{teacher.department || '—'}</td>
                  <td>{teacher.employment_type}</td>
                  {canManage && (
                    <td className="row-actions">
                      <Link to={`/teachers/${teacher.id}/edit`}>Edit</Link>
                      <button type="button" className="action-danger" onClick={() => handleDelete(teacher)}>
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
