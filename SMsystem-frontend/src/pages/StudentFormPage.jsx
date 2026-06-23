import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { classroomsApi, studentsApi, unwrapItem, unwrapList } from '../api/client'
import StudentForm from '../components/StudentForm'

export default function StudentFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [initialValues, setInitialValues] = useState({})
  const [classrooms, setClassrooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')
      try {
        const classroomsRes = await classroomsApi.list()
        if (active) {
          setClassrooms(unwrapList(classroomsRes))
        }

        if (isEdit) {
          const response = await studentsApi.get(id)
          if (active) {
            const data = unwrapItem(response)
            setInitialValues({
              ...data,
              class_id: data.class_id ?? data.class?.id ?? '',
            })
          }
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
        await studentsApi.update(id, payload)
      } else {
        await studentsApi.create(payload)
      }
      navigate('/students')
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
          <Link to="/students" className="back-link">
            ← Back to students
          </Link>
          <h1>{isEdit ? 'Edit student' : 'Add student'}</h1>
        </div>
      </div>

      {loading && <p>Loading student...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && (
        <StudentForm
          key={initialValues.id ?? 'new'}
          initialValues={initialValues}
          classrooms={classrooms}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? 'Update student' : 'Create student'}
        />
      )}
    </section>
  )
}
