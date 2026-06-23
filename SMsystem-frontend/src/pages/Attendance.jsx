import { useCallback, useEffect, useState } from 'react'
import {
  attendanceApi,
  classroomsApi,
  lookupsApi,
  unwrapItem,
  unwrapList,
} from '../api/client'
import { canMarkAttendance } from '../utils/permissions'
import { useAuth } from '../hooks/useAuth'

const STATUS_OPTIONS = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
  { value: 'excused', label: 'Excused' },
  { value: 'half_day', label: 'Half day' },
  { value: 'sick', label: 'Sick' },
]

function todayString() {
  return new Date().toISOString().slice(0, 10)
}

export default function Attendance() {
  const { user } = useAuth()
  const canMark = canMarkAttendance(user)

  const [classrooms, setClassrooms] = useState([])
  const [terms, setTerms] = useState([])
  const [classId, setClassId] = useState('')
  const [termId, setTermId] = useState('')
  const [date, setDate] = useState(todayString)
  const [roster, setRoster] = useState([])
  const [summary, setSummary] = useState(null)
  const [classInfo, setClassInfo] = useState(null)
  const [marks, setMarks] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadLookups() {
      try {
        const [classroomsRes, termsRes] = await Promise.all([
          classroomsApi.list(),
          lookupsApi.terms(),
        ])
        const classList = unwrapList(classroomsRes)
        const termList = unwrapList(termsRes)
        setClassrooms(classList)
        setTerms(termList)
        if (classList.length > 0) {
          setClassId(String(classList[0].id))
        }
        const currentTerm = termList.find((term) => term.is_current)
        if (currentTerm) {
          setTermId(String(currentTerm.id))
        }
      } catch (err) {
        setError(err.message)
      }
    }

    loadLookups()
  }, [])

  const loadRoster = useCallback(async () => {
    if (!classId) {
      return
    }

    setLoading(true)
    setError('')
    setMessage('')
    try {
      const params = { date }
      if (termId) {
        params.term_id = termId
      }
      const response = await attendanceApi.roster(classId, params)
      const data = unwrapItem(response)
      setClassInfo(data.class)
      setSummary(data.summary)
      setRoster(data.students || [])

      const initialMarks = {}
      for (const row of data.students || []) {
        initialMarks[row.student_id] = {
          status: row.attendance?.status || 'present',
          reason: row.attendance?.reason || '',
        }
      }
      setMarks(initialMarks)
    } catch (err) {
      setError(err.message)
      setRoster([])
      setSummary(null)
    } finally {
      setLoading(false)
    }
  }, [classId, date, termId])

  useEffect(() => {
    if (classId) {
      loadRoster()
    }
  }, [classId, date, termId, loadRoster])

  const handleStatusChange = (studentId, status) => {
    setMarks((current) => ({
      ...current,
      [studentId]: {
        ...current[studentId],
        status,
      },
    }))
  }

  const handleReasonChange = (studentId, reason) => {
    setMarks((current) => ({
      ...current,
      [studentId]: {
        ...current[studentId],
        reason,
      },
    }))
  }

  const markAll = (status) => {
    setMarks((current) => {
      const next = { ...current }
      for (const row of roster) {
        next[row.student_id] = {
          ...next[row.student_id],
          status,
        }
      }
      return next
    })
  }

  const handleSave = async () => {
    if (!classId || roster.length === 0) {
      return
    }

    setSaving(true)
    setError('')
    setMessage('')
    try {
      const payload = {
        attendance_date: date,
        records: roster.map((row) => ({
          student_id: row.student_id,
          status: marks[row.student_id]?.status || 'present',
          reason: marks[row.student_id]?.reason || undefined,
        })),
      }
      if (termId) {
        payload.term_id = Number(termId)
      }

      const response = await attendanceApi.save(classId, payload)
      const data = unwrapItem(response)
      setSummary(data.summary)
      setRoster(data.students || [])
      setMessage(response.message || 'Attendance saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Attendance</h1>
          <p className="muted">Mark daily attendance for a class.</p>
        </div>
      </div>

      <div className="attendance-filters form-grid">
        <label>
          Class
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            <option value="">Select class</option>
            {classrooms.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Term
          <select value={termId} onChange={(e) => setTermId(e.target.value)}>
            <option value="">Current term</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {classInfo && summary && (
        <div className="stat-grid attendance-summary">
          <article className="stat-card">
            <span className="stat-label">Class</span>
            <strong>{classInfo.name}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Present</span>
            <strong>{summary.present}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Absent</span>
            <strong>{summary.absent}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Unmarked</span>
            <strong>{summary.unmarked}</strong>
          </article>
        </div>
      )}

      {canMark && roster.length > 0 && (
        <div className="panel-actions attendance-bulk">
          <button type="button" className="btn btn-secondary" onClick={() => markAll('present')}>
            Mark all present
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => markAll('absent')}>
            Mark all absent
          </button>
          {canMark && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save attendance'}
            </button>
          )}
        </div>
      )}

      {loading && <p>Loading roster...</p>}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && !error && classId && roster.length === 0 && (
        <p className="muted">No active students in this class.</p>
      )}

      {!loading && roster.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Admission #</th>
                <th>Student</th>
                <th>Status</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((row) => (
                <tr key={row.student_id}>
                  <td>{row.admission_number}</td>
                  <td>{row.full_name}</td>
                  <td>
                    <select
                      value={marks[row.student_id]?.status || 'present'}
                      onChange={(e) => handleStatusChange(row.student_id, e.target.value)}
                      disabled={!canMark}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      placeholder="Optional note"
                      value={marks[row.student_id]?.reason || ''}
                      onChange={(e) => handleReasonChange(row.student_id, e.target.value)}
                      disabled={!canMark}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
