import { useCallback, useEffect, useState } from 'react'
import { classroomsApi, lookupsApi, resultsApi, subjectsApi, unwrapItem, unwrapList } from '../api/client'

export default function Results() {
  const [classrooms, setClassrooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [terms, setTerms] = useState([])
  const [classId, setClassId] = useState('')
  const [termId, setTermId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadLookups() {
      try {
        const [classroomsRes, subjectsRes, termsRes] = await Promise.all([
          classroomsApi.list(),
          subjectsApi.list(),
          lookupsApi.terms(),
        ])
        const classList = unwrapList(classroomsRes)
        const termList = unwrapList(termsRes)
        setClassrooms(classList)
        setSubjects(unwrapList(subjectsRes))
        setTerms(termList)
        if (classList.length > 0) setClassId(String(classList[0].id))
        const currentTerm = termList.find((term) => term.is_current)
        if (currentTerm) setTermId(String(currentTerm.id))
      } catch (err) {
        setError(err.message)
      }
    }

    loadLookups()
  }, [])

  const loadResults = useCallback(async () => {
    if (!classId || !termId) return

    setLoading(true)
    setError('')
    try {
      const params = { term_id: termId }
      if (subjectId) params.subject_id = subjectId
      const response = await resultsApi.forClass(classId, params)
      setData(unwrapItem(response))
    } catch (err) {
      setError(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [classId, termId, subjectId])

  useEffect(() => {
    loadResults()
  }, [loadResults])

  const resultMap = new Map()
  if (data?.results) {
    for (const result of data.results) {
      resultMap.set(`${result.student_id}-${result.subject_id}`, result)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Results</h1>
          <p className="muted">View entered scores by class and term.</p>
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
          Term
          <select value={termId} onChange={(e) => setTermId(e.target.value)}>
            <option value="">Select term</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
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
      </div>

      {loading && <p>Loading results...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && data && data.results?.length === 0 && (
        <p className="muted">No results recorded for this selection yet.</p>
      )}

      {!loading && data && data.results?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                {(data.subjects || []).map((subject) => (
                  <th key={subject.id}>{subject.code}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data.students || []).map((student) => (
                <tr key={student.id}>
                  <td>{student.full_name}</td>
                  {(data.subjects || []).map((subject) => {
                    const result = resultMap.get(`${student.id}-${subject.id}`)
                    return (
                      <td key={subject.id}>
                        {result ? (
                          <>
                            {result.marks_obtained}/{result.total_marks}{' '}
                            <span className="grade-chip">{result.grade}</span>
                          </>
                        ) : (
                          '—'
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
