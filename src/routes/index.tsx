import { Routes, Route, Navigate } from 'react-router-dom'
import Login from '../pages/auth/Login'
import AdminDashboard from '../pages/admin/AdminDashboard'
import TeacherDashboard from '../pages/teacher/TeacherDashboard'
import StudentDashboard from '../pages/student/StudentDashboard'
import Departments from '../pages/admin/Departments'
import Classes from '../pages/admin/Classes'
import Subjects from '../pages/admin/Subjects'
import Teachers from '../pages/admin/Teachers'
import Students from '../pages/admin/Students'
import AdminAttendance from '../pages/admin/AdminAttendance'
import TeacherAttendance from '../pages/teacher/TeacherAttendance'
import StudentAttendance from '../pages/student/StudentAttendance'
import AdminLeaves from '../pages/admin/AdminLeaves'
import TeacherLeaves from '../pages/teacher/TeacherLeaves'
import StudentLeaves from '../pages/student/StudentLeaves'
import Notifications from '../pages/admin/Notifications'
import AdminReports from '../pages/admin/AdminReports'
import TeacherReports from '../pages/teacher/TeacherReports'
import Settings from '../pages/admin/Settings'
import TeacherClasses from '../pages/teacher/TeacherClasses'
import TeacherProfile from '../pages/teacher/TeacherProfile'
import StudentProfile from '../pages/student/StudentProfile'
import Unauthorized from '../pages/Unauthorized'
import NotFound from '../pages/NotFound'
import ProtectedRoute from '../components/common/ProtectedRoute'
import AdminLayout from '../components/layout/AdminLayout'
import TeacherLayout from '../components/layout/TeacherLayout'
import StudentLayout from '../components/layout/StudentLayout'
import { useAuth } from '../hooks/useAuth'
import { Loader2 } from 'lucide-react'

function HomeRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  switch (user.role) {
    case 'ADMIN':
      return <Navigate to="/admin/dashboard" replace />
    case 'TEACHER':
      return <Navigate to="/teacher/dashboard" replace />
    case 'STUDENT':
      return <Navigate to="/student/dashboard" replace />
    default:
      return <Navigate to="/login" replace />
  }
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Root Landing Redirect */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/departments" element={<Departments />} />
          <Route path="/admin/classes" element={<Classes />} />
          <Route path="/admin/subjects" element={<Subjects />} />
          <Route path="/admin/teachers" element={<Teachers />} />
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/attendance" element={<AdminAttendance />} />
          <Route path="/admin/leave-requests" element={<AdminLeaves />} />
          <Route path="/admin/notifications" element={<Notifications />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Protected Teacher Routes */}
      <Route element={<ProtectedRoute allowedRoles={['TEACHER']} />}>
        <Route element={<TeacherLayout />}>
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/attendance" element={<TeacherAttendance />} />
          <Route path="/teacher/classes" element={<TeacherClasses />} />
          <Route path="/teacher/leave-requests" element={<TeacherLeaves />} />
          <Route path="/teacher/reports" element={<TeacherReports />} />
          <Route path="/teacher/profile" element={<TeacherProfile />} />
        </Route>
      </Route>

      {/* Protected Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
        <Route element={<StudentLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/attendance" element={<StudentAttendance />} />
          <Route path="/student/leave-requests" element={<StudentLeaves />} />
          <Route path="/student/notifications" element={<Notifications />} />
          <Route path="/student/profile" element={<StudentProfile />} />
        </Route>
      </Route>

      {/* 404 Not Found Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
