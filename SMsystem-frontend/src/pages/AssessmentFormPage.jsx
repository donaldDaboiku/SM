import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  assessmentsApi,
  classroomsApi,
  lookupsApi,
  subjectsApi,
  unwrapItem,
  unwrapList,
} from '../api/client'
import AssessmentForm from '../components/AssessmentForm'

export default function AssessmentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [initialValues, setInitialValues] = useState({})
  const [classrooms, setClassrooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [terms, setTerms] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')
      try {
        const [classroomsRes, subjectsRes, termsRes] = await Promise.all([
          classroomsApi.list(),
          subjectsApi.list(),
          lookupsApi.terms(),
        ])

        if (!active) return

        setClassrooms(unwrapList(classroomsRes))
        setSubjects(unwrapList(subjectsRes))
        setTerms(unwrapList(termsRes))

        if (isEdit) {
          const response = await assessmentsApi.get(id)
          const data = unwrapItem(response)
          setInitialValues({
            ...data,
            class_id: data.class_id ?? data.class?.id ?? '',
            subject_id: data.subject_id ?? data.subject?.id ?? '',
            term_id: data.term_id ?? data.term?.id ?? '',
          })
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [id, isEdit])

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await assessmentsApi.update(id, payload)
      } else {
        await assessmentsApi.create(payload)
      }
      navigate('/assessments')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <Link to="/assessments" className="back-link">
            ← Back to assessments
          </Link>
          <h1>{isEdit ? 'Edit assessment' : 'Add assessment'}</h1>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && (
        <AssessmentForm
          key={initialValues.id ?? 'new'}
          initialValues={initialValues}
          classrooms={classrooms}
          subjects={subjects}
          terms={terms}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? 'Update assessment' : 'Create assessment'}
        />
      )}
    </section>
  )
}
