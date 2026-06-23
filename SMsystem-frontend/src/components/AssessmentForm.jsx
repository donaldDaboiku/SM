import { useState } from 'react'

const emptyAssessment = {
  title: '',
  type: 'exam',
  class_id: '',
  subject_id: '',
  term_id: '',
  total_marks: 100,
  passing_marks: 40,
  weightage: 100,
  assessment_date: '',
  due_date: '',
  status: 'draft',
  instructions: '',
  description: '',
}

function buildAssessmentForm(initialValues = {}) {
  return { ...emptyAssessment, ...initialValues }
}

export default function AssessmentForm({
  initialValues = {},
  classrooms = [],
  subjects = [],
  terms = [],
  onSubmit,
  submitting,
  submitLabel,
}) {
  const [form, setForm] = useState(() => buildAssessmentForm(initialValues))

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: ['total_marks', 'passing_marks', 'weightage'].includes(name)
        ? value === '' ? '' : Number(value)
        : value,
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
          Title
          <input name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label>
          Type
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="exam">Exam</option>
            <option value="test">Test</option>
            <option value="quiz">Quiz</option>
            <option value="assignment">Assignment</option>
            <option value="project">Project</option>
            <option value="practical">Practical</option>
          </select>
        </label>
        <label>
          Class
          <select name="class_id" value={form.class_id} onChange={handleChange} required>
            <option value="">Select class</option>
            {classrooms.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Subject
          <select name="subject_id" value={form.subject_id} onChange={handleChange} required>
            <option value="">Select subject</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Term
          <select name="term_id" value={form.term_id} onChange={handleChange} required>
            <option value="">Select term</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Assessment date
          <input
            name="assessment_date"
            type="date"
            value={form.assessment_date}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Total marks
          <input
            name="total_marks"
            type="number"
            min="1"
            value={form.total_marks}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Passing marks
          <input
            name="passing_marks"
            type="number"
            min="0"
            value={form.passing_marks}
            onChange={handleChange}
          />
        </label>
        <label>
          Weightage (%)
          <input
            name="weightage"
            type="number"
            min="0"
            max="100"
            value={form.weightage}
            onChange={handleChange}
          />
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label className="full-width">
          Instructions
          <textarea name="instructions" value={form.instructions} onChange={handleChange} rows={2} />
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
