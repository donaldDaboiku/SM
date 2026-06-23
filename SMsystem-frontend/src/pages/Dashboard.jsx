import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  canViewAssessments,
  canViewAttendance,
  canViewClassrooms,
  canViewNotices,
  canViewPayments,
  canViewResults,
  canViewStudents,
  canViewSubjects,
  canViewTeachers,
  getHomePath,
  isFocusedStaff,
  isParent,
  isStudent,
} from '../utils/permissions'

const QUICK_LINKS = [
  { to: '/students', label: 'Students', icon: 'students', can: canViewStudents },
  { to: '/teachers', label: 'Teachers', icon: 'teachers', can: canViewTeachers },
  { to: '/classes', label: 'Classes', icon: 'classes', can: canViewClassrooms },
  { to: '/subjects', label: 'Subjects', icon: 'subjects', can: canViewSubjects },
  { to: '/attendance', label: 'Attendance', icon: 'attendance', can: canViewAttendance },
  { to: '/assessments', label: 'Assessments', icon: 'assessments', can: canViewAssessments },
  { to: '/results', label: 'Results', icon: 'results', can: canViewResults },
  { to: '/notices', label: 'Notices', icon: 'notices', can: canViewNotices },
  { to: '/payments', label: 'Payments', icon: 'payments', can: canViewPayments },
]

function QuickIcon({ name }) {
  const paths = {
    students: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </svg>
    ),
    teachers: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
    classes: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </svg>
    ),
    subjects: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
    attendance: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M9 16l2 2 4-4" />
      </svg>
    ),
    assessments: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    results: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    notices: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      </svg>
    ),
    payments: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="1" y="4" width="22" height="16" rx="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
  }

  return <span className="quick-link-icon">{paths[name]}</span>
}

export default function Dashboard() {
  const { user } = useAuth()

  if (isParent(user)) {
    return <Navigate to="/parent" replace />
  }

  if (isStudent(user)) {
    return <Navigate to="/student" replace />
  }

  if (isFocusedStaff(user)) {
    return <Navigate to={getHomePath(user)} replace />
  }

  const firstName = user?.first_name || user?.name?.split(' ')?.[0]
  const links = QUICK_LINKS.filter((item) => item.can(user))

  return (
    <section className="panel">
      <div className="dashboard-hero">
        <h1>Welcome back{firstName ? `, ${firstName}` : ''}</h1>
        <p className="muted">
          You are signed in as <strong>{user?.user_type}</strong>
          {user?.school_id ? ` · School #${user.school_id}` : ''}.
        </p>
      </div>

      <div className="stat-grid">
        <article className="stat-card">
          <span className="stat-label">Account</span>
          <strong>{user?.email}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Status</span>
          <strong>{user?.status || 'active'}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Role</span>
          <strong>{user?.user_type}</strong>
        </article>
      </div>

      {links.length > 0 && (
        <div>
          <h2 className="section-heading">Quick access</h2>
          <p className="muted section-subheading">
            Jump to a module
          </p>
          <div className="quick-links">
            {links.map((item) => (
              <Link key={item.to} to={item.to} className="quick-link">
                <QuickIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="info-box">
        <h2>Demo accounts</h2>
        <p className="muted">
          After running <code>php artisan migrate:fresh --seed</code>:
        </p>
        <ul className="demo-list">
          <li>
            <strong>admin@demo.com</strong> — full student & teacher management
          </li>
          <li>
            <strong>principal@demo.com</strong> — same as admin for records
          </li>
          <li>
            <strong>teacher@demo.com</strong> — view students only
          </li>
          <li>
            <strong>chidi@demo.com</strong> — student self-service portal
          </li>
          <li>
            <strong>parent@demo.com</strong> — parent portal (children, fees, notices)
          </li>
          <li>
            <strong>staff@demo.com</strong> — notices & inventory (read-only stock)
          </li>
          <li>
            <strong>librarian@demo.com</strong> — library catalog & circulation
          </li>
          <li>
            <strong>accountant@demo.com</strong> — payments, expenses & finance reports
          </li>
        </ul>
        <p className="muted">
          Password for all demo accounts: <code>password</code>
        </p>
      </div>
    </section>
  )
}
