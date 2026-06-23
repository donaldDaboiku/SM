import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { noticesApi, unwrapItem } from '../api/client'
import NoticeForm from '../components/NoticeForm'

export default function NoticeFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [initialValues, setInitialValues] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return

    let active = true

    async function loadNotice() {
      setLoading(true)
      setError('')
      try {
        const response = await noticesApi.get(id)
        if (active) {
          const data = unwrapItem(response)
          setInitialValues({
            ...data,
            expires_at: data.expires_at ? data.expires_at.slice(0, 10) : '',
          })
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadNotice()
    return () => {
      active = false
    }
  }, [id, isEdit])

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await noticesApi.update(id, payload)
      } else {
        await noticesApi.create(payload)
      }
      navigate('/notices')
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
          <Link to="/notices" className="back-link">
            ← Back to notices
          </Link>
          <h1>{isEdit ? 'Edit notice' : 'Post notice'}</h1>
        </div>
      </div>

      {loading && <p>Loading notice...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && (
        <NoticeForm
          key={initialValues.id ?? 'new'}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={isEdit ? 'Update notice' : 'Publish notice'}
        />
      )}
    </section>
  )
}
