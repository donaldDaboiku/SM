import { useState } from 'react'

const emptyNotice = {
  title: '',
  content: '',
  type: 'general',
  priority: 'medium',
  target_audience: 'all',
  expires_at: '',
  is_published: true,
}

function buildNoticeForm(initialValues = {}) {
  return {
    ...emptyNotice,
    ...initialValues,
    is_published: initialValues.is_published ?? true,
  }
}

export default function NoticeForm({ initialValues = {}, onSubmit, submitting, submitLabel }) {
  const [form, setForm] = useState(() => buildNoticeForm(initialValues))

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const payload = { ...form }
    Object.keys(payload).forEach((key) => {
      if (payload[key] === '') {
        delete payload[key]
      }
    })
    onSubmit(payload)
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="full-width">
          Title
          <input name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label>
          Type
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="general">General</option>
            <option value="academic">Academic</option>
            <option value="event">Event</option>
            <option value="holiday">Holiday</option>
            <option value="emergency">Emergency</option>
            <option value="exam">Exam</option>
            <option value="fee">Fee</option>
          </select>
        </label>
        <label>
          Priority
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>
        <label>
          Audience
          <select name="target_audience" value={form.target_audience} onChange={handleChange}>
            <option value="all">Everyone</option>
            <option value="students">Students</option>
            <option value="teachers">Teachers</option>
            <option value="parents">Parents</option>
            <option value="staff">Staff</option>
          </select>
        </label>
        <label>
          Expires on
          <input name="expires_at" type="date" value={form.expires_at} onChange={handleChange} />
        </label>
        <label className="checkbox-field">
          <input
            name="is_published"
            type="checkbox"
            checked={form.is_published}
            onChange={handleChange}
          />
          Publish immediately
        </label>
        <label className="full-width">
          Content
          <textarea name="content" value={form.content} onChange={handleChange} rows={6} required />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
