import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { assessmentsApi, scoresApi, unwrapItem } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canViewAssessments } from '../utils/permissions'

export default function ScoreEntryPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const canEnter = canViewAssessments(user)

  const [assessment, setAssessment] = useState(null)
  const [roster, setRoster] = useState([])
  const [summary, setSummary] = useState(null)
  const [scores, setScores] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadRoster = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const assessmentRes = await assessmentsApi.get(id)
      const assessmentData = unwrapItem(assessmentRes)
      setAssessment(assessmentData)

      const rosterRes = await scoresApi.roster(assessmentData.class_id, id)
      const data = unwrapItem(rosterRes)
      setSummary(data.summary)
      setRoster(data.students || [])

      const initialScores = {}
      for (const row of data.students || []) {
        initialScores[row.student_id] = {
          marks_obtained: row.result?.marks_obtained ?? '',
          teacher_comment: row.result?.teacher_comment ?? '',
        }
      }
      setScores(initialScores)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadRoster()
  }, [loadRoster])

  const handleScoreChange = (studentId, field, value) => {
    setScores((current) => ({
      ...current,
      [studentId]: {
        ...current[studentId],
        [field]: value,
      },
    }))
  }

  const handleSave = async () => {
    if (!assessment || roster.length === 0) return

    setSaving(true)
    setError('')
    setMessage('')
    try {
      const records = roster
        .filter((row) => scores[row.student_id]?.marks_obtained !== '')
        .map((row) => ({
          student_id: row.student_id,
          marks_obtained: Number(scores[row.student_id].marks_obtained),
          teacher_comment: scores[row.student_id].teacher_comment || undefined,
        }))

      if (records.length === 0) {
        throw new Error('Enter at least one score before saving.')
      }

      const response = await scoresApi.save(assessment.class_id, id, { records })
      const data = unwrapItem(response)
      setSummary(data.summary)
      setRoster(data.students || [])
      setMessage(response.message || 'Scores saved.')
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
          <Link to="/assessments" className="back-link">
            ← Back to assessments
          </Link>
          <h1>Enter scores</h1>
          {assessment && (
            <p className="muted">
              {assessment.title} · {assessment.subject?.name} · {assessment.class?.name} · out of{' '}
              {assessment.total_marks}
            </p>
          )}
        </div>
      </div>

      {summary && (
        <div className="stat-grid attendance-summary">
          <article className="stat-card">
            <span className="stat-label">Students</span>
            <strong>{summary.total}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Entered</span>
            <strong>{summary.entered}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Pending</span>
            <strong>{summary.pending}</strong>
          </article>
        </div>
      )}

      {canEnter && roster.length > 0 && (
        <div className="panel-actions attendance-bulk">
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save scores'}
          </button>
        </div>
      )}

      {loading && <p>Loading roster...</p>}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && roster.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Admission #</th>
                <th>Student</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((row) => {
                const marks = scores[row.student_id]?.marks_obtained
                const total = summary?.total_marks || assessment?.total_marks || 100
                const pct =
                  marks !== '' && marks !== undefined
                    ? ((Number(marks) / total) * 100).toFixed(1)
                    : null

                return (
                  <tr key={row.student_id}>
                    <td>{row.admission_number}</td>
                    <td>{row.full_name}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        max={total}
                        step="0.5"
                        value={scores[row.student_id]?.marks_obtained ?? ''}
                        onChange={(e) =>
                          handleScoreChange(row.student_id, 'marks_obtained', e.target.value)
                        }
                        disabled={!canEnter}
                        className="score-input"
                      />
                      <span className="muted"> / {total}</span>
                    </td>
                    <td>{row.result?.grade || (pct ? `${pct}%` : '—')}</td>
                    <td>
                      <input
                        type="text"
                        placeholder="Optional"
                        value={scores[row.student_id]?.teacher_comment ?? ''}
                        onChange={(e) =>
                          handleScoreChange(row.student_id, 'teacher_comment', e.target.value)
                        }
                        disabled={!canEnter}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
