import { useState } from 'react'

const emptyStudent = {
  first_name: '',
  last_name: '',
  middle_name: '',
  email: '',
  phone: '',
  gender: 'male',
  date_of_birth: '',
  address: '',
  admission_date: '',
  class_id: '',
  blood_group: '',
  genotype: '',
  password: '',
}

function buildStudentForm(initialValues = {}) {
  return { ...emptyStudent, ...initialValues }
}

export default function StudentForm({
  initialValues = {},
  classrooms = [],
  onSubmit,
  submitting,
  submitLabel,
}) {
  const [form, setForm] = useState(() => buildStudentForm(initialValues))

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const payload = { ...form }
    if (!payload.password) {
      delete payload.password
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
          Middle name
          <input name="middle_name" value={form.middle_name} onChange={handleChange} />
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
          Gender
          <select name="gender" value={form.gender} onChange={handleChange} required>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </label>
        <label>
          Date of birth
          <input
            name="date_of_birth"
            type="date"
            value={form.date_of_birth}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Admission date
          <input
            name="admission_date"
            type="date"
            value={form.admission_date}
            onChange={handleChange}
          />
        </label>
        <label>
          Class
          <select name="class_id" value={form.class_id} onChange={handleChange}>
            <option value="">Unassigned</option>
            {classrooms.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Blood group
          <select name="blood_group" value={form.blood_group} onChange={handleChange}>
            <option value="">Select</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </label>
        <label>
          Genotype
          <select name="genotype" value={form.genotype} onChange={handleChange}>
            <option value="">Select</option>
            {['AA', 'AS', 'SS', 'AC'].map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <label className="full-width">
          Address
          <input name="address" value={form.address} onChange={handleChange} />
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
