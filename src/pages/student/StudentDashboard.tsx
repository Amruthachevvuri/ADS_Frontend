import { useEffect, useState } from 'react'
import api from '../../services/api'
import {
  TrendingUp,
  Bell,
  FileSpreadsheet,
  CheckCircle,
  BookOpen,
  Loader2,
} from 'lucide-react'

interface SubjectAttendance {
  subject_id: number
  subject_name: string
  subject_code: string
  total_sessions: number
  present_sessions: number
  percentage: number
}

interface StudentMetrics {
  attendance_percentage: number
  subject_wise_attendance: SubjectAttendance[]
  unread_notifications: number
  pending_leaves: number
  approved_leaves: number
  rejected_leaves: number
}

export default function StudentDashboard() {
  const [metrics, setMetrics] = useState<StudentMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStudentData() {
      try {
        setLoading(true)
        const response = await api.get('/dashboard')
        setMetrics(response.data.data.metrics)
      } catch (error) {
        console.error('Failed to load student dashboard:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStudentData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
      </div>
    )
  }

  const overallRate = metrics?.attendance_percentage || 0

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Real-time status of your course attendances.</p>
      </div>

      {/* Grid of Highlight Metrics */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
        {/* Attendance Rate */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between col-span-1 lg:col-span-2">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase">Overall Attendance</span>
            <p className="text-3xl font-extrabold text-gray-900 mt-1">{overallRate}%</p>
            <div className="w-48 bg-gray-100 rounded-full h-2 mt-2">
              <div
                className={`h-2 rounded-full ${
                  overallRate >= 75 ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{ width: `${overallRate}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {overallRate >= 75
                ? 'Great! You satisfy the 75% attendance criteria.'
                : 'Warning: Below the required 75% attendance threshold.'}
            </p>
          </div>
          <div className={`p-4 rounded-2xl ${overallRate >= 75 ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
            <TrendingUp className="h-8 w-8" />
          </div>
        </div>

        {/* Notifications Count */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase">Unread Messages</span>
            <p className="text-2xl font-bold text-gray-900">{metrics?.unread_notifications || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Bell className="h-6 w-6" />
          </div>
        </div>

        {/* Pending Leaves */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase">Pending Leaves</span>
            <p className="text-2xl font-bold text-gray-900">{metrics?.pending_leaves || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-yellow-50 text-yellow-600">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
        </div>

        {/* Approved Leaves */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase">Approved Leaves</span>
            <p className="text-2xl font-bold text-gray-900">{metrics?.approved_leaves || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-green-50 text-green-600">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Subject Wise breakdown */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary-600" />
            Subject-wise Breakdown
          </h3>
          <p className="text-xs text-gray-400 mt-1">Review register percentages per course subject.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {metrics?.subject_wise_attendance && metrics.subject_wise_attendance.length > 0 ? (
            metrics.subject_wise_attendance.map((subject) => (
              <div
                key={subject.subject_id}
                className="border border-gray-100 rounded-2xl p-5 hover:border-primary-100 hover:shadow-md transition duration-150 bg-gray-50/30"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2.5 py-1 rounded-full uppercase">
                      {subject.subject_code}
                    </span>
                    <h4 className="text-base font-bold text-gray-900 mt-2">{subject.subject_name}</h4>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-gray-900">{subject.percentage}%</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {subject.present_sessions} of {subject.total_sessions} sessions
                    </p>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-5">
                  <div
                    className={`h-2.5 rounded-full ${
                      subject.percentage >= 75 ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${subject.percentage}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-10 text-gray-500 text-sm font-medium">
              No registered subject courses found.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
