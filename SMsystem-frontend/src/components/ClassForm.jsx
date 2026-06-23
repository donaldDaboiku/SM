import { useState } from 'react'

const emptyClass = {
  name: '',
  code: '',
  class_level_id: '',
  academic_session_id: '',
  room_number: '',
  capacity: 30,
  class_teacher_id: '',
  status: 'active',
}

function buildClassForm(initialValues = {}) {
  return { ...emptyClass, ...initialValues }
}

export default function ClassForm({
  initialValues = {},
  sessions = [],
  classLevels = [],
  teachers = [],
  onSubmit,
  submitting,
  submitLabel,
}) {
  const [form, setForm] = useState(() => buildClassForm(initialValues))

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: name === 'capacity' ? (value === '' ? '' : Number(value)) : value,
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
        <label>
          Class name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Code
          <input name="code" value={form.code} onChange={handleChange} placeholder="Auto-generated if blank" />
        </label>
        <label>
          Class level
          <select name="class_level_id" value={form.class_level_id} onChange={handleChange} required>
            <option value="">Select level</option>
            {classLevels.map((level) => (
              <option key={level.id} value={level.id}>
                {level.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Academic session
          <select
            name="academic_session_id"
            value={form.academic_session_id}
            onChange={handleChange}
            required
          >
            <option value="">Select session</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Room number
          <input name="room_number" value={form.room_number} onChange={handleChange} />
        </label>
        <label>
          Capacity
          <input
            name="capacity"
            type="number"
            min="1"
            max="200"
            value={form.capacity}
            onChange={handleChange}
          />
        </label>
        <label>
          Class teacher
          <select name="class_teacher_id" value={form.class_teacher_id} onChange={handleChange}>
            <option value="">None</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.user_id}>
                {teacher.full_name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="completed">Completed</option>
          </select>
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
