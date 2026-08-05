import { useEffect, useState } from 'react'
import { attendanceService } from '../../services/attendance'
import { useAuth } from '../../hooks/useAuth'
import api from '../../services/api'
import type { AttendanceResponse, AttendanceStatus } from '../../types/attendance'
import {
  Calendar,
  Loader2,
  TrendingUp,
  Award,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
} from 'lucide-react'

export default function StudentAttendance() {
  const { user } = useAuth()
  
  // Resolve student_id safely from the profile details structure
  const studentId =
    user?.profileDetails && 'student_id' in user.profileDetails
      ? user.profileDetails.student_id
      : undefined

  const [records, setRecords] = useState<AttendanceResponse[]>([])
  const [percentage, setPercentage] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  // Subject code/name lookup
  const [subjectMap, setSubjectMap] = useState<Map<number, { name: string; code: string }>>(new Map())
  const [teacherMap, setTeacherMap] = useState<Map<number, string>>(new Map())

  // Pagination
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Load subject and teacher lookups
  const loadLookups = async () => {
    try {
      const subRes = await api.get('/subjects?limit=100')
      const subItems = subRes.data.data.items || []
      const sMap = new Map<number, { name: string; code: string }>()
      subItems.forEach((s: any) => sMap.set(s.id, { name: s.name, code: s.code }))
      setSubjectMap(sMap)

      const teachRes = await api.get('/teachers?limit=100')
      const teachItems = teachRes.data.data.items || []
      const tMap = new Map<number, string>()
      teachItems.forEach((t: any) => tMap.set(t.id, t.name || `${t.first_name} ${t.last_name}`.trim()))
      setTeacherMap(tMap)
    } catch (error) {
      console.error('Failed to load display lookups:', error)
    }
  }

  // Load attendance data
  const loadPersonalAttendance = async (currentPage: number, sid: number) => {
    try {
      setLoading(true)
      const data = await attendanceService.listAttendance(
        currentPage,
        10,
        sid // Filter by current student
      )
      setRecords(data.items)
      setTotalPages(data.pages)

      // Fetch student percentage
      const pct = await attendanceService.getStudentPercentage(sid)
      setPercentage(pct)
    } catch (error) {
      console.error('Failed to load student attendance registers:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLookups()
  }, [])

  useEffect(() => {
    if (studentId) {
      loadPersonalAttendance(page, Number(studentId))
    }
  }, [page, studentId])

  if (loading && records.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
      </div>
    )
  }

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case 'PRESENT':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-700">Present</span>
      case 'ABSENT':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700">Absent</span>
      case 'LATE':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700">Late</span>
      case 'EXCUSED':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-700">Excused</span>
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Attendance Log</h1>
        <p className="text-sm text-gray-500 mt-1">Review your personal attendance percentages.</p>
      </div>

      {/* KPI Highlight Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary-600" />
            <h3 className="text-lg font-bold text-gray-900">Your Attendance Overview</h3>
          </div>
          <p className="text-sm text-gray-500 max-w-md">
            Overall status metrics aggregated across all active courses and lectures this semester.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-gray-50/50 border border-gray-100 px-6 py-4 rounded-2xl w-full sm:w-auto">
          <div className={`p-3 rounded-xl ${percentage >= 75 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
            {percentage >= 75 ? <Award className="h-6 w-6" /> : <TrendingUp className="h-6 w-6" />}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Attendance Rate</p>
            <p className="text-2xl font-extrabold text-gray-900">{percentage}%</p>
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Session Logs</h3>
          <p className="text-xs text-gray-400 mt-0.5">Chronological record of individual roll calls.</p>
        </div>

        <div className="overflow-x-auto">
          {records.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/70">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject Code</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject Name</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Marked By</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {records.map((rec) => {
                  const subject = subjectMap.get(rec.subject_id)
                  const teacher = teacherMap.get(rec.teacher_id)
                  return (
                    <tr key={rec.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-semibold">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {rec.date}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-primary-600 uppercase">
                        {subject?.code || `SUB${rec.subject_id}`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        {subject?.name || 'Loading name...'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                        {teacher || `Teacher #${rec.teacher_id}`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(rec.status)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm font-medium">
              No attendance logs recorded for your account.
            </div>
          )}
        </div>

        {/* Paging */}
        {totalPages > 1 && (
          <div className="bg-gray-50/70 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-900 disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <div className="text-sm font-semibold text-gray-500">
              Page {page} of {totalPages}
            </div>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-900 disabled:opacity-50"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
