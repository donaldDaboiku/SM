import { useCallback, useEffect, useState } from 'react'
import { classroomsApi, lookupsApi, reportsApi, unwrapList } from '../api/client'
import { LoadingState } from '../components/PageStates'

function monthStart() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

async function downloadPdf(response, filename) {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message || 'Download failed')
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const [classrooms, setClassrooms] = useState([])
  const [terms, setTerms] = useState([])
  const [classId, setClassId] = useState('')
  const [termId, setTermId] = useState('')
  const [from, setFrom] = useState(monthStart())
  const [to, setTo] = useState(today())
  const [attendance, setAttendance] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    Promise.all([classroomsApi.list(), lookupsApi.terms()])
      .then(([cRes, tRes]) => {
        const list = unwrapList(cRes)
        const termList = unwrapList(tRes)
        setClassrooms(list)
        setTerms(termList)
        if (list.length > 0) setClassId(String(list[0].id))
        const current = termList.find((t) => t.is_current)
        if (current) setTermId(String(current.id))
      })
      .catch((err) => setError(err.message))
  }, [])

  const loadAttendance = useCallback(async () => {
    if (!classId) return
    setLoading(true)
    setError('')
    try {
      const res = await reportsApi.attendance(classId, { from, to })
      setAttendance(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [classId, from, to])

  const loadResults = useCallback(async () => {
    if (!classId || !termId) return
    setLoading(true)
    setError('')
    try {
      const res = await reportsApi.results(classId, { term_id: termId })
      setResults(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [classId, termId])

  const handleAttendancePdf = async () => {
    setMessage('')
    try {
      const res = await reportsApi.attendancePdf(classId, { from, to })
      await downloadPdf(res, `attendance-${classId}.pdf`)
      setMessage('Attendance PDF downloaded.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleResultsPdf = async () => {
    setMessage('')
    try {
      const res = await reportsApi.resultsPdf(classId, { term_id: termId })
      await downloadPdf(res, `results-${classId}.pdf`)
      setMessage('Results PDF downloaded.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Academic reports</h1>
          <p className="muted">Attendance summaries and class result sheets with PDF export.</p>
        </div>
        <div className="panel-actions">
          <select value={classId} onChange={(e) => setClassId(e.target.value)} className="filter-select">
            {classrooms.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="finance-grid">
        <div className="info-box">
          <h2>Attendance report</h2>
          <div className="form-grid" style={{ marginBottom: '1rem' }}>
            <label>
              From
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label>
              To
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </label>
          </div>
          <div className="panel-actions">
            <button type="button" className="btn btn-secondary" onClick={loadAttendance}>
              Load summary
            </button>
            <button type="button" className="btn btn-primary" onClick={handleAttendancePdf}>
              Download PDF
            </button>
          </div>
          {loading && <LoadingState label="Loading..." />}
          {attendance && (
            <p className="muted" style={{ marginTop: '1rem' }}>
              {attendance.summary.students} students · average rate{' '}
              {attendance.summary.average_rate}%
            </p>
          )}
        </div>

        <div className="info-box">
          <h2>Results report</h2>
          <label style={{ display: 'block', marginBottom: '1rem' }}>
            Term
            <select value={termId} onChange={(e) => setTermId(e.target.value)} className="filter-select">
              {terms.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="panel-actions">
            <button type="button" className="btn btn-secondary" onClick={loadResults}>
              Load summary
            </button>
            <button type="button" className="btn btn-primary" onClick={handleResultsPdf}>
              Download PDF
            </button>
          </div>
          {results && (
            <p className="muted" style={{ marginTop: '1rem' }}>
              {results.results?.length || 0} result records · {results.subjects?.length || 0} subjects
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
