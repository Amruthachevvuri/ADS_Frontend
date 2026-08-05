import { useEffect, useState } from 'react'
import api from '../../services/api'
import {
  BookOpen,
  GraduationCap,
  Users,
  FileSpreadsheet,
  Activity,
  Calendar,
  Loader2,
} from 'lucide-react'

interface RecentAttendanceRecord {
  id: number
  student_name: string
  roll_number: string
  subject_name: string
  date: string
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
}

interface TeacherMetrics {
  assigned_subjects: number
  assigned_classes: number
  total_students: number
  pending_leaves: number
  recent_attendance: RecentAttendanceRecord[]
}

export default function TeacherDashboard() {
  const [metrics, setMetrics] = useState<TeacherMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchTeacherData() {
      try {
        setLoading(true)
        const response = await api.get('/dashboard')
        setMetrics(response.data.data.metrics)
      } catch (error) {
        console.error('Failed to load teacher dashboard details:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchTeacherData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
      </div>
    )
  }

  const statCards = [
    { label: 'Assigned Subjects', value: metrics?.assigned_subjects || 0, icon: BookOpen, color: 'text-blue-600 bg-blue-50' },
    { label: 'Assigned Classes', value: metrics?.assigned_classes || 0, icon: GraduationCap, color: 'text-green-600 bg-green-50' },
    { label: 'Total Students', value: metrics?.total_students || 0, icon: Users, color: 'text-purple-600 bg-purple-50' },
    { label: 'Pending Leaves', value: metrics?.pending_leaves || 0, icon: FileSpreadsheet, color: 'text-red-600 bg-red-50' },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700">Present</span>
      case 'ABSENT':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700">Absent</span>
      case 'LATE':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700">Late</span>
      case 'EXCUSED':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">Excused</span>
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">{status}</span>
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Quick summary of classes and attendance records.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Attendance Sheet Marks */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary-600" />
          <div>
            <h3 className="text-lg font-bold text-gray-900">Recent Attendance Marked</h3>
            <p className="text-xs text-gray-400">The 5 most recent records uploaded by you.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {metrics?.recent_attendance && metrics.recent_attendance.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/70">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Roll Number</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {metrics.recent_attendance.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {record.date}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{record.student_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold uppercase">{record.roll_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">{record.subject_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(record.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm font-medium">
              No recently marked attendance sessions recorded.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
