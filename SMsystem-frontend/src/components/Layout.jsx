import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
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
  canViewLibrary,
  canViewExpenses,
  canViewInventory,
  canViewFinanceReports,
  canViewTimetable,
  canViewAcademicReports,
} from '../utils/permissions'

function Icon({ name }) {
  const icons = {
    dashboard: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
    students: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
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
        <polyline points="9 22 9 12 15 12 15 22" />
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
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M9 16l2 2 4-4" />
      </svg>
    ),
    assessments: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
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
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
    payments: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="1" y="4" width="22" height="16" rx="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
    library: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <line x1="8" y1="6" x2="16" y2="6" />
        <line x1="8" y1="10" x2="16" y2="10" />
      </svg>
    ),
    expenses: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    inventory: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      </svg>
    ),
    finance: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    timetable: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    reports: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    menu: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    ),
    school: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c0 1 2 3 6 3s6-2 6-3v-5" />
      </svg>
    ),
  }

  return icons[name] || null
}

function getInitials(user) {
  if (user?.first_name && user?.last_name) {
    return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
  }
  if (user?.name) {
    const parts = user.name.trim().split(/\s+/)
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : parts[0][0].toUpperCase()
  }
  return user?.email?.[0]?.toUpperCase() || '?'
}

function getDisplayName(user) {
  if (user?.name) return user.name
  if (user?.first_name) {
    return [user.first_name, user.last_name].filter(Boolean).join(' ')
  }
  return user?.email || 'User'
}

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/parent': 'Parent home',
  '/parent/notices': 'School notices',
  '/student': 'Student portal',
  '/library': 'Library',
  '/students': 'Students',
  '/students/new': 'Add student',
  '/teachers': 'Teachers',
  '/teachers/new': 'Add teacher',
  '/classes': 'Classes',
  '/classes/new': 'Add class',
  '/subjects': 'Subjects',
  '/subjects/new': 'Add subject',
  '/attendance': 'Attendance',
  '/assessments': 'Assessments',
  '/assessments/new': 'New assessment',
  '/results': 'Results',
  '/notices': 'Notices',
  '/notices/new': 'New notice',
  '/payments': 'Payments',
  '/expenses': 'Expenses',
  '/inventory': 'Inventory',
  '/finance': 'Finance overview',
  '/timetable': 'Timetable',
  '/reports': 'Academic reports',
}

function resolvePageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  if (pathname.startsWith('/parent/children/')) return 'Child details'
  if (pathname.includes('/edit')) return 'Edit record'
  if (pathname.includes('/scores')) return 'Score entry'
  return 'School Management'
}

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  const parentUser = isParent(user)
  const studentUser = isStudent(user)
  const portalUser = parentUser || studentUser
  const focusedStaff = isFocusedStaff(user)
  const homePath = getHomePath(user)
  const onHome = location.pathname === homePath

  const staffNavItems = [
    { to: homePath, end: true, label: portalUser || focusedStaff ? 'Home' : 'Dashboard', icon: 'dashboard', show: !portalUser },
    { to: '/students', label: 'Students', icon: 'students', show: canViewStudents(user) },
    { to: '/teachers', label: 'Teachers', icon: 'teachers', show: canViewTeachers(user) },
    { to: '/classes', label: 'Classes', icon: 'classes', show: canViewClassrooms(user) },
    { to: '/subjects', label: 'Subjects', icon: 'subjects', show: canViewSubjects(user) },
    { to: '/attendance', label: 'Attendance', icon: 'attendance', show: canViewAttendance(user) },
    { to: '/assessments', label: 'Assessments', icon: 'assessments', show: canViewAssessments(user) },
    { to: '/results', label: 'Results', icon: 'results', show: canViewResults(user) },
    { to: '/notices', label: 'Notices', icon: 'notices', show: canViewNotices(user) && homePath !== '/notices' },
    { to: '/payments', label: 'Payments', icon: 'payments', show: canViewPayments(user) && homePath !== '/payments' },
    { to: '/expenses', label: 'Expenses', icon: 'expenses', show: canViewExpenses(user) },
    { to: '/finance', label: 'Finance', icon: 'finance', show: canViewFinanceReports(user) },
    { to: '/library', label: 'Library', icon: 'library', show: canViewLibrary(user) && !studentUser && homePath !== '/library' },
    { to: '/inventory', label: 'Inventory', icon: 'inventory', show: canViewInventory(user) },
    { to: '/timetable', label: 'Timetable', icon: 'timetable', show: canViewTimetable(user) },
    { to: '/reports', label: 'Reports', icon: 'reports', show: canViewAcademicReports(user) },
  ].filter((item) => item.show)

  const parentNavItems = [
    { to: '/parent', end: true, label: 'Home', icon: 'dashboard', show: parentUser },
    { to: '/parent/notices', label: 'Notices', icon: 'notices', show: parentUser },
  ].filter((item) => item.show)

  const studentNavItems = [
    { to: '/student', end: true, label: 'Home', icon: 'dashboard', show: studentUser },
  ].filter((item) => item.show)

  const navItems = parentUser ? parentNavItems : studentUser ? studentNavItems : staffNavItems

  const useFlatNav = portalUser || focusedStaff

  const mainNav = useFlatNav
    ? navItems
    : navItems.filter(
        (item) => item.to === '/' || ['/notices', '/library', '/inventory', '/timetable', '/reports'].includes(item.to)
      )

  const financeNav = useFlatNav
    ? []
    : navItems.filter((item) => ['/payments', '/expenses', '/finance'].includes(item.to))

  const recordsNav = useFlatNav
    ? []
    : navItems.filter((item) =>
        ['/students', '/teachers', '/classes', '/subjects'].includes(item.to)
      )

  const academicsNav = useFlatNav
    ? []
    : navItems.filter((item) => ['/attendance', '/assessments', '/results'].includes(item.to))

  const renderLink = (item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
    >
      <Icon name={item.icon} />
      {item.label}
    </NavLink>
  )

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay${sidebarOpen ? ' visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <Link to={homePath} className="sidebar-brand">
          <span className="sidebar-brand-icon">
            <Icon name="school" />
          </span>
          School MS
        </Link>

        <nav className="sidebar-nav">
          {mainNav.map(renderLink)}

          {financeNav.length > 0 && (
            <>
              <span className="sidebar-nav-label">Finance</span>
              {financeNav.map(renderLink)}
            </>
          )}

          {recordsNav.length > 0 && (
            <>
              <span className="sidebar-nav-label">Records</span>
              {recordsNav.map(renderLink)}
            </>
          )}

          {academicsNav.length > 0 && (
            <>
              <span className="sidebar-nav-label">Academics</span>
              {academicsNav.map(renderLink)}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="sidebar-avatar">{getInitials(user)}</span>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{getDisplayName(user)}</span>
              <span className="sidebar-user-role">{user?.user_type || 'user'}</span>
            </div>
          </div>
          <button type="button" className="sidebar-logout" onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Icon name="menu" />
          </button>
          {!onHome && (
            <Link to={homePath} className="dashboard-back">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              {portalUser ? 'Home' : 'Dashboard'}
            </Link>
          )}
          <span className="topbar-title">{resolvePageTitle(location.pathname)}</span>
        </header>

        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
