import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { studentsApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageRecords } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

export default function Students() {
  const { user } = useAuth()
  const canManage = canManageRecords(user)

  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const loadStudents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await studentsApi.list(search ? { search } : {})
      setStudents(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(loadStudents, 250)
    return () => clearTimeout(timer)
  }, [loadStudents])

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.full_name}?`)) {
      return
    }

    try {
      await studentsApi.remove(student.id)
      setStudents((current) => current.filter((row) => row.id !== student.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Students</h1>
          <p className="muted">Manage enrolled students for your school.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            placeholder="Search students"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          {canManage && (
            <Link to="/students/new" className="btn btn-primary">
              Add student
            </Link>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading students..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && students.length === 0 && (
        <EmptyState message="No students found." />
      )}

      {!loading && !error && students.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Admission #</th>
                <th>Name</th>
                <th>Email</th>
                <th>Class</th>
                <th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.admission_number}</td>
                  <td>{student.full_name}</td>
                  <td>{student.email}</td>
                  <td>{student.class?.name || '—'}</td>
                  <td>{student.status}</td>
                  {canManage && (
                    <td className="row-actions">
                      <Link to={`/students/${student.id}/edit`}>Edit</Link>
                      <button type="button" className="action-danger" onClick={() => handleDelete(student)}>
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
