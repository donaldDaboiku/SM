import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { assessmentsApi, classroomsApi, lookupsApi, subjectsApi, unwrapList } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageAssessments } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

export default function Assessments() {
  const { user } = useAuth()
  const canManage = canManageAssessments(user)

  const [assessments, setAssessments] = useState([])
  const [classrooms, setClassrooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [terms, setTerms] = useState([])
  const [classId, setClassId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [termId, setTermId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadLookups() {
      try {
        const [classroomsRes, subjectsRes, termsRes] = await Promise.all([
          classroomsApi.list(),
          subjectsApi.list(),
          lookupsApi.terms(),
        ])
        setClassrooms(unwrapList(classroomsRes))
        setSubjects(unwrapList(subjectsRes))
        setTerms(unwrapList(termsRes))
      } catch (err) {
        setError(err.message)
      }
    }

    loadLookups()
  }, [])

  const loadAssessments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (classId) params.class_id = classId
      if (subjectId) params.subject_id = subjectId
      if (termId) params.term_id = termId
      const response = await assessmentsApi.list(params)
      setAssessments(unwrapList(response))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [classId, subjectId, termId])

  useEffect(() => {
    loadAssessments()
  }, [loadAssessments])

  const handleDelete = async (assessment) => {
    if (!window.confirm(`Delete assessment "${assessment.title}"?`)) {
      return
    }

    try {
      await assessmentsApi.remove(assessment.id)
      setAssessments((current) => current.filter((row) => row.id !== assessment.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Assessments</h1>
          <p className="muted">Create exams, tests, and assignments for score entry.</p>
        </div>
        <div className="panel-actions">
          {canManage && (
            <Link to="/assessments/new" className="btn btn-primary">
              Add assessment
            </Link>
          )}
        </div>
      </div>

      <div className="attendance-filters form-grid">
        <label>
          Class
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            <option value="">All classes</option>
            {classrooms.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Subject
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Term
          <select value={termId} onChange={(e) => setTermId(e.target.value)}>
            <option value="">All terms</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <LoadingState label="Loading assessments..." />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && assessments.length === 0 && (
        <EmptyState message="No assessments found." />
      )}

      {!loading && !error && assessments.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Date</th>
                <th>Marks</th>
                <th>Entered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id}>
                  <td>{assessment.title}</td>
                  <td>{assessment.class?.name || '—'}</td>
                  <td>{assessment.subject?.name || '—'}</td>
                  <td>{assessment.type}</td>
                  <td>{assessment.assessment_date}</td>
                  <td>{assessment.total_marks}</td>
                  <td>{assessment.results_count ?? 0}</td>
                  <td className="row-actions">
                    <Link to={`/assessments/${assessment.id}/scores`}>Enter scores</Link>
                    {canManage && (
                      <>
                        <Link to={`/assessments/${assessment.id}/edit`}>Edit</Link>
                        <button type="button" className="action-danger" onClick={() => handleDelete(assessment)}>
                          Delete
                        </button>
                      </>
                    )}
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
