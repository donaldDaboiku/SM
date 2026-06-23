import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import StudentFormPage from './pages/StudentFormPage'
import Teachers from './pages/Teachers'
import TeacherFormPage from './pages/TeacherFormPage'
import Classes from './pages/Classes'
import ClassFormPage from './pages/ClassFormPage'
import Subjects from './pages/Subjects'
import SubjectFormPage from './pages/SubjectFormPage'
import Attendance from './pages/Attendance'
import Assessments from './pages/Assessments'
import AssessmentFormPage from './pages/AssessmentFormPage'
import ScoreEntryPage from './pages/ScoreEntryPage'
import Results from './pages/Results'
import Notices from './pages/Notices'
import NoticeFormPage from './pages/NoticeFormPage'
import Payments from './pages/Payments'
import ParentDashboard from './pages/ParentDashboard'
import ParentChild from './pages/ParentChild'
import ParentNotices from './pages/ParentNotices'
import StudentPortal from './pages/StudentPortal'
import Library from './pages/Library'
import Expenses from './pages/Expenses'
import Inventory from './pages/Inventory'
import FinanceReports from './pages/FinanceReports'
import Timetable from './pages/Timetable'
import Reports from './pages/Reports'
import './App.css'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="students/new" element={<StudentFormPage />} />
            <Route path="students/:id/edit" element={<StudentFormPage />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="teachers/new" element={<TeacherFormPage />} />
            <Route path="teachers/:id/edit" element={<TeacherFormPage />} />
            <Route path="classes" element={<Classes />} />
            <Route path="classes/new" element={<ClassFormPage />} />
            <Route path="classes/:id/edit" element={<ClassFormPage />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="subjects/new" element={<SubjectFormPage />} />
            <Route path="subjects/:id/edit" element={<SubjectFormPage />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="assessments" element={<Assessments />} />
            <Route path="assessments/new" element={<AssessmentFormPage />} />
            <Route path="assessments/:id/edit" element={<AssessmentFormPage />} />
            <Route path="assessments/:id/scores" element={<ScoreEntryPage />} />
            <Route path="results" element={<Results />} />
            <Route path="notices" element={<Notices />} />
            <Route path="notices/new" element={<NoticeFormPage />} />
            <Route path="notices/:id/edit" element={<NoticeFormPage />} />
            <Route path="payments" element={<Payments />} />
            <Route path="parent" element={<ParentDashboard />} />
            <Route path="parent/notices" element={<ParentNotices />} />
            <Route path="parent/children/:studentId" element={<ParentChild />} />
            <Route path="student" element={<StudentPortal />} />
            <Route path="library" element={<Library />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="finance" element={<FinanceReports />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
