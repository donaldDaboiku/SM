import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  classroomsApi,
  lookupsApi,
  teachersApi,
  unwrapItem,
  unwrapList,
} from '../api/client'
import ClassForm from '../components/ClassForm'

export default function ClassFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [initialValues, setInitialValues] = useState({})
  const [sessions, setSessions] = useState([])
  const [classLevels, setClassLevels] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')
      try {
        const [sessionsRes, levelsRes, teachersRes] = await Promise.all([
          lookupsApi.academicSessions(),
          lookupsApi.classLevels(),
          teachersApi.list(),
        ])

        if (!active) {
          return
        }

        setSessions(unwrapList(sessionsRes))
        setClassLevels(unwrapList(levelsRes))
        setTeachers(unwrapList(teachersRes))

        if (isEdit) {
          const response = await classroomsApi.get(id)
          if (active) {
            const data = unwrapItem(response)
            setInitialValues({
              ...data,
              class_level_id: data.class_level?.id ?? '',
              academic_session_id: data.academic_session?.id ?? '',
              class_teacher_id: data.class_teacher?.id ?? '',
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
        await classroomsApi.update(id, payload)
      } else {
        await classroomsApi.create(payload)
      }
      navigate('/classes')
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
          <Link to="/classes" className="back-link">
            ← Back to classes
          </Link>
          <h1>{isEdit ? 'Edit class' : 'Add class'}</h1>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && (
        <ClassForm
          key={initialValues.id ?? 'new'}
          initialValues={initialValues}
          sessions={sessions}
          classLevels={classLevels}
          teachers={teachers}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? 'Update class' : 'Create class'}
        />
      )}
    </section>
  )
}
