import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { subjectsApi, unwrapItem } from '../api/client'
import SubjectForm from '../components/SubjectForm'

export default function SubjectFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [initialValues, setInitialValues] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) {
      return
    }

    let active = true

    async function loadSubject() {
      setLoading(true)
      setError('')
      try {
        const response = await subjectsApi.get(id)
        if (active) {
          setInitialValues(unwrapItem(response))
        }
      } catch (err) {
        if (active) {
          setError(err.message)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadSubject()

    return () => {
      active = false
    }
  }, [id, isEdit])

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await subjectsApi.update(id, payload)
      } else {
        await subjectsApi.create(payload)
      }
      navigate('/subjects')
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
          <Link to="/subjects" className="back-link">
            ← Back to subjects
          </Link>
          <h1>{isEdit ? 'Edit subject' : 'Add subject'}</h1>
        </div>
      </div>

      {loading && <p>Loading subject...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && (
        <SubjectForm
          key={initialValues.id ?? 'new'}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? 'Update subject' : 'Create subject'}
        />
      )}
    </section>
  )
}
