import { useCallback, useEffect, useState } from 'react'
import {
  classroomsApi,
  subjectsApi,
  teachersApi,
  timetableApi,
  unwrapList,
} from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageTimetable, isTeacher } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function formatDay(day) {
  return day.charAt(0).toUpperCase() + day.slice(1)
}

function formatTime(time) {
  if (!time) return '—'
  return String(time).slice(0, 5)
}

export default function Timetable() {
  const { user } = useAuth()
  const canManage = canManageTimetable(user)
  const teacherView = isTeacher(user)
  const [viewMode, setViewMode] = useState(teacherView ? 'mine' : 'class')

  const [classrooms, setClassrooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [classId, setClassId] = useState('')
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    subject_id: '',
    teacher_id: '',
    day_of_week: 'monday',
    start_time: '08:00',
    end_time: '08:45',
    room_number: '',
  })

  useEffect(() => {
    if (viewMode === 'mine') return

    Promise.all([classroomsApi.list(), subjectsApi.list(), teachersApi.list()])
      .then(([cRes, sRes, tRes]) => {
        const list = unwrapList(cRes)
        setClassrooms(list)
        setSubjects(unwrapList(sRes))
        setTeachers(unwrapList(tRes))
        if (list.length > 0) setClassId(String(list[0].id))
      })
      .catch((err) => setError(err.message))
  }, [viewMode])

  const loadSlots = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (viewMode === 'mine') {
        const response = await timetableApi.mine()
        setSlots(response.data || [])
        return
      }

      if (!classId) return
      const response = await timetableApi.forClass(classId)
      setSlots(response.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [classId, viewMode])

  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await timetableApi.createSlot({
        ...form,
        class_id: Number(classId),
        teacher_id: form.teacher_id ? Number(form.teacher_id) : null,
        subject_id: Number(form.subject_id),
      })
      setShowForm(false)
      setMessage('Period added.')
      loadSlots()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this period?')) return
    try {
      await timetableApi.removeSlot(id)
      setMessage('Period removed.')
      loadSlots()
    } catch (err) {
      setError(err.message)
    }
  }

  const grouped = DAYS.map((day) => ({
    day,
    slots: slots.filter((s) => s.day_of_week === day),
  }))

  const showClassPicker = viewMode === 'class'
  const title = viewMode === 'mine' ? 'My timetable' : 'Class timetable'
  const subtitle =
    viewMode === 'mine'
      ? 'Your weekly teaching schedule across all assigned classes.'
      : 'Weekly schedule by class, subject, and teacher.'

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
        </div>
        <div className="panel-actions">
          {teacherView && (
            <div className="view-toggle" role="tablist" aria-label="Timetable view">
              <button
                type="button"
                className={viewMode === 'mine' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                onClick={() => setViewMode('mine')}
              >
                My schedule
              </button>
              <button
                type="button"
                className={viewMode === 'class' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                onClick={() => setViewMode('class')}
              >
                By class
              </button>
            </div>
          )}
          {showClassPicker && (
            <select value={classId} onChange={(e) => setClassId(e.target.value)} className="filter-select">
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {canManage && showClassPicker && (
            <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
              Add period
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading timetable..." />}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && slots.length === 0 && (
        <EmptyState
          message={
            viewMode === 'mine'
              ? 'No periods assigned to you yet.'
              : 'No periods scheduled for this class yet.'
          }
        />
      )}

      {!loading && slots.length > 0 && (
        <div className="timetable-grid">
          {grouped.map(({ day, slots: daySlots }) => (
            <div key={day} className="timetable-day">
              <h3>{formatDay(day)}</h3>
              {daySlots.length === 0 ? (
                <p className="muted">—</p>
              ) : (
                <ul className="timetable-slots">
                  {daySlots.map((slot) => (
                    <li key={slot.id} className="timetable-slot-card">
                      <strong>
                        {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                      </strong>
                      <span>{slot.subject?.name || slot.subject}</span>
                      {viewMode === 'mine' ? (
                        <span className="muted">{slot.class_name || '—'}</span>
                      ) : (
                        <span className="muted">
                          {slot.teacher?.user
                            ? `${slot.teacher.user.first_name || ''} ${slot.teacher.user.last_name || ''}`.trim()
                            : slot.teacher || 'No teacher'}
                        </span>
                      )}
                      {slot.room_number && <span className="muted">Room {slot.room_number}</span>}
                      {canManage && showClassPicker && (
                        <button type="button" className="link-danger" onClick={() => handleDelete(slot.id)}>
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Add period</h2>
            <form className="entity-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Day
                  <select
                    value={form.day_of_week}
                    onChange={(e) => setForm((f) => ({ ...f, day_of_week: e.target.value }))}
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {formatDay(d)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Subject
                  <select
                    value={form.subject_id}
                    onChange={(e) => setForm((f) => ({ ...f, subject_id: e.target.value }))}
                    required
                  >
                    <option value="">Select subject</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Teacher
                  <select
                    value={form.teacher_id}
                    onChange={(e) => setForm((f) => ({ ...f, teacher_id: e.target.value }))}
                  >
                    <option value="">Optional</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name || t.email}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Start
                  <input
                    type="time"
                    value={form.start_time}
                    onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  End
                  <input
                    type="time"
                    value={form.end_time}
                    onChange={(e) => setForm((f) => ({ ...f, end_time: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Room
                  <input
                    value={form.room_number}
                    onChange={(e) => setForm((f) => ({ ...f, room_number: e.target.value }))}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Add period'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
