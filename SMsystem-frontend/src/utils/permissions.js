export function canManageRecords(user) {
  return ['admin', 'principal', 'super_admin'].includes(user?.user_type)
}

export function canViewStudents(user) {
  return ['admin', 'teacher', 'principal', 'super_admin'].includes(user?.user_type)
}

export function canViewTeachers(user) {
  return ['admin', 'principal', 'super_admin'].includes(user?.user_type)
}

export function canViewClassrooms(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canViewSubjects(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canViewAttendance(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canMarkAttendance(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canViewAssessments(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canManageAssessments(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canViewResults(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canViewNotices(user) {
  return [
    'admin',
    'principal',
    'teacher',
    'super_admin',
    'accountant',
    'librarian',
    'staff',
  ].includes(user?.user_type)
}

export function canManageNotices(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}

export function canViewPayments(user) {
  return ['admin', 'principal', 'super_admin', 'accountant'].includes(user?.user_type)
}

export function canManagePayments(user) {
  return ['admin', 'principal', 'super_admin', 'accountant'].includes(user?.user_type)
}

export function isParent(user) {
  return user?.user_type === 'parent'
}

export function isStudent(user) {
  return user?.user_type === 'student'
}

export function isTeacher(user) {
  return user?.user_type === 'teacher'
}

export function isAccountant(user) {
  return user?.user_type === 'accountant'
}

export function isLibrarian(user) {
  return user?.user_type === 'librarian'
}

export function isStaff(user) {
  return user?.user_type === 'staff'
}

export function isPortalUser(user) {
  return isParent(user) || isStudent(user)
}

export function isFocusedStaff(user) {
  return isAccountant(user) || isLibrarian(user) || isStaff(user)
}

export function getHomePath(user) {
  if (isParent(user)) return '/parent'
  if (isStudent(user)) return '/student'
  if (isAccountant(user)) return '/payments'
  if (isLibrarian(user)) return '/library'
  if (isStaff(user)) return '/notices'
  return '/'
}

export function canViewLibrary(user) {
  return [
    'admin',
    'principal',
    'teacher',
    'student',
    'librarian',
    'super_admin',
  ].includes(user?.user_type)
}

export function canManageLibrary(user) {
  return ['admin', 'principal', 'librarian', 'super_admin'].includes(user?.user_type)
}

export function canViewExpenses(user) {
  return ['admin', 'principal', 'accountant', 'super_admin'].includes(user?.user_type)
}

export function canManageExpenses(user) {
  return canViewExpenses(user)
}

export function canViewInventory(user) {
  return ['admin', 'principal', 'staff', 'super_admin'].includes(user?.user_type)
}

export function canManageInventory(user) {
  return ['admin', 'principal', 'super_admin'].includes(user?.user_type)
}

export function canViewFinanceReports(user) {
  return ['admin', 'principal', 'accountant', 'super_admin'].includes(user?.user_type)
}

export function canViewTimetable(user) {
  return ['admin', 'principal', 'teacher', 'student', 'super_admin'].includes(user?.user_type)
}

export function canManageTimetable(user) {
  return ['admin', 'principal', 'super_admin'].includes(user?.user_type)
}

export function canViewAcademicReports(user) {
  return ['admin', 'principal', 'teacher', 'super_admin'].includes(user?.user_type)
}
