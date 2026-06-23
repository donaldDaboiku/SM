import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { teachersApi, unwrapItem } from '../api/client'
import TeacherForm from '../components/TeacherForm'

export default function TeacherFormPage() {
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

    async function loadTeacher() {
      setLoading(true)
      setError('')
      try {
        const response = await teachersApi.get(id)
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

    loadTeacher()

    return () => {
      active = false
    }
  }, [id, isEdit])

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await teachersApi.update(id, payload)
      } else {
        await teachersApi.create(payload)
      }
      navigate('/teachers')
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
          <Link to="/teachers" className="back-link">
            ← Back to teachers
          </Link>
          <h1>{isEdit ? 'Edit teacher' : 'Add teacher'}</h1>
        </div>
      </div>

      {loading && <p>Loading teacher...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && (
        <TeacherForm
          key={initialValues.id ?? 'new'}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? 'Update teacher' : 'Create teacher'}
        />
      )}
    </section>
  )
}
