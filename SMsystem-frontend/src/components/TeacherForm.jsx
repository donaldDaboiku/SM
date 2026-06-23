import { useState } from 'react'

const emptyTeacher = {
  first_name: '',
  last_name: '',
  middle_name: '',
  email: '',
  phone: '',
  gender: '',
  date_of_birth: '',
  address: '',
  employment_type: 'permanent',
  employment_date: '',
  contract_end_date: '',
  qualification: '',
  specialization: '',
  years_of_experience: '',
  department: '',
  teaching_level: 'all',
  is_class_teacher: false,
  is_head_of_department: false,
  password: '',
}

function buildTeacherForm(initialValues = {}) {
  return { ...emptyTeacher, ...initialValues }
}

export default function TeacherForm({ initialValues = {}, onSubmit, submitting, submitLabel }) {
  const [form, setForm] = useState(() => buildTeacherForm(initialValues))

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
    if (!payload.password) {
      delete payload.password
    }
    if (payload.years_of_experience !== '') {
      payload.years_of_experience = Number(payload.years_of_experience)
    } else {
      delete payload.years_of_experience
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
          First name
          <input name="first_name" value={form.first_name} onChange={handleChange} required />
        </label>
        <label>
          Last name
          <input name="last_name" value={form.last_name} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Phone
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="08012345678" />
        </label>
        <label>
          Employment type
          <select name="employment_type" value={form.employment_type} onChange={handleChange}>
            <option value="permanent">Permanent</option>
            <option value="contract">Contract</option>
            <option value="part_time">Part time</option>
            <option value="volunteer">Volunteer</option>
          </select>
        </label>
        <label>
          Employment date
          <input
            name="employment_date"
            type="date"
            value={form.employment_date}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Department
          <input name="department" value={form.department} onChange={handleChange} />
        </label>
        <label>
          Qualification
          <input name="qualification" value={form.qualification} onChange={handleChange} />
        </label>
        <label>
          Specialization
          <input name="specialization" value={form.specialization} onChange={handleChange} />
        </label>
        <label>
          Years of experience
          <input
            name="years_of_experience"
            type="number"
            min="0"
            value={form.years_of_experience}
            onChange={handleChange}
          />
        </label>
        <label>
          Teaching level
          <select name="teaching_level" value={form.teaching_level} onChange={handleChange}>
            <option value="all">All</option>
            <option value="nursery">Nursery</option>
            <option value="primary">Primary</option>
            <option value="junior">Junior</option>
            <option value="senior">Senior</option>
          </select>
        </label>
        <label className="checkbox-field">
          <input
            name="is_class_teacher"
            type="checkbox"
            checked={form.is_class_teacher}
            onChange={handleChange}
          />
          Class teacher
        </label>
        <label className="checkbox-field">
          <input
            name="is_head_of_department"
            type="checkbox"
            checked={form.is_head_of_department}
            onChange={handleChange}
          />
          Head of department
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder={initialValues.email ? 'Leave blank to keep current' : 'Min. 8 characters'}
          />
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
