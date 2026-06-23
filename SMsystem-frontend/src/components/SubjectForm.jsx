import { useState } from 'react'

const emptySubject = {
  name: '',
  code: '',
  short_name: '',
  type: 'core',
  position: '',
  has_practical: false,
  description: '',
}

function buildSubjectForm(initialValues = {}) {
  return { ...emptySubject, ...initialValues }
}

export default function SubjectForm({ initialValues = {}, onSubmit, submitting, submitLabel }) {
  const [form, setForm] = useState(() => buildSubjectForm(initialValues))

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : name === 'position' && value !== '' ? Number(value) : value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const payload = { ...form }
    if (payload.position === '') {
      delete payload.position
    }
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
        <label>
          Subject name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Code
          <input name="code" value={form.code} onChange={handleChange} required />
        </label>
        <label>
          Short name
          <input name="short_name" value={form.short_name} onChange={handleChange} />
        </label>
        <label>
          Type
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="core">Core</option>
            <option value="elective">Elective</option>
            <option value="extra_curricular">Extra curricular</option>
          </select>
        </label>
        <label>
          Position
          <input name="position" type="number" min="1" value={form.position} onChange={handleChange} />
        </label>
        <label className="checkbox-field">
          <input
            name="has_practical"
            type="checkbox"
            checked={form.has_practical}
            onChange={handleChange}
          />
          Has practical component
        </label>
        <label className="full-width">
          Description
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} />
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
