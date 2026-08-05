import { useEffect, useState } from 'react'
import { attendanceService } from '../../services/attendance'
import { classService } from '../../services/class'
import { subjectService } from '../../services/subject'
import api from '../../services/api'
import type { AttendanceResponse, AttendanceStatus } from '../../types/attendance'
import type { ClassModel } from '../../types/class'
import type { Subject } from '../../types/subject'
import {
  Search,
  Edit2,
  Loader2,
  X,
  Calendar,
  Filter,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
} from 'lucide-react'
import toast from 'react-hot-toast'

interface Lookups {
  students: Map<number, { name: string; roll: string }>
  subjects: Map<number, string>
  teachers: Map<number, string>
  classes: Map<number, string>
}

export default function AdminAttendance() {
  const [records, setRecords] = useState<AttendanceResponse[]>([])
  const [loading, setLoading] = useState(true)

  // Dropdown lists
  const [classes, setClasses] = useState<ClassModel[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])

  // Lookup maps for display IDs
  const [maps, setMaps] = useState<Lookups>({
    students: new Map(),
    subjects: new Map(),
    teachers: new Map(),
    classes: new Map(),
  })

  // Filters & Pagination
  const [studentSearch, setStudentSearch] = useState('')
  const [classFilter, setClassFilter] = useState<number | undefined>(undefined)
  const [subjectFilter, setSubjectFilter] = useState<number | undefined>(undefined)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Edit Modal
  const [editingRecord, setEditingRecord] = useState<AttendanceResponse | null>(null)
  const [editStatus, setEditStatus] = useState<AttendanceStatus>('PRESENT')
  const [submitting, setSubmitting] = useState(false)

  // Load all display lookups
  const loadLookups = async () => {
    try {
      const tempMaps = {
        students: new Map<number, { name: string; roll: string }>(),
        subjects: new Map<number, string>(),
        teachers: new Map<number, string>(),
        classes: new Map<number, string>(),
      }

      const classData = await classService.listClasses(1, 100)
      setClasses(classData.items)
      classData.items.forEach((c) => tempMaps.classes.set(c.id, `${c.class_name} (${c.section})`))

      const subjectData = await subjectService.listSubjects(1, 100)
      setSubjects(subjectData.items)
      subjectData.items.forEach((s) => tempMaps.subjects.set(s.id, s.name))

      // Students for display
      const studentsRes = await api.get('/students?limit=100')
      const students = studentsRes.data.data.items || []
      students.forEach((s: any) => tempMaps.students.set(s.id, { name: s.name, roll: s.roll_number }))

      // Teachers for display
      const teachersRes = await api.get('/teachers?limit=100')
      const teachers = teachersRes.data.data.items || []
      teachers.forEach((t: any) => tempMaps.teachers.set(t.id, t.name || `${t.first_name} ${t.last_name}`.trim()))

      setMaps(tempMaps)
    } catch (error) {
      console.error('Failed to load lookups data map:', error)
    }
  }

  // Load list of attendance registers
  const loadAttendance = async (
    currentPage: number,
    start?: string,
    end?: string,
    clsId?: number,
    subId?: number
  ) => {
    try {
      setLoading(true)
      const data = await attendanceService.listAttendance(
        currentPage,
        10,
        undefined, // studentId
        undefined, // teacherId
        subId,
        clsId,
        start || undefined,
        end || undefined
      )
      setRecords(data.items)
      setTotalPages(data.pages)
    } catch (error) {
      console.error('Failed to load attendance logs:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLookups()
  }, [])

  useEffect(() => {
    loadAttendance(page, startDate, endDate, classFilter, subjectFilter)
  }, [page, startDate, endDate, classFilter, subjectFilter])

  const handleEditClick = (rec: AttendanceResponse) => {
    setEditingRecord(rec)
    setEditStatus(rec.status)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRecord) return
    setSubmitting(true)
    try {
      await attendanceService.updateAttendance(editingRecord.id, { status: editStatus })
      toast.success('Attendance record updated!')
      setEditingRecord(null)
      loadAttendance(page, startDate, endDate, classFilter, subjectFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to update record'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case 'PRESENT':
        return <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700">Present</span>
      case 'ABSENT':
        return <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700">Absent</span>
      case 'LATE':
        return <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700">Late</span>
      case 'EXCUSED':
        return <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">Excused</span>
    }
  }

  // Client-side filter matching the student search input
  const filteredRecords = records.filter((rec) => {
    const studentInfo = maps.students.get(rec.student_id)
    if (!studentSearch) return true
    if (!studentInfo) return false
    return (
      studentInfo.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      studentInfo.roll.toLowerCase().includes(studentSearch.toLowerCase())
    )
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Attendance Manager</h1>
        <p className="text-sm text-gray-500 mt-1">Review and modify student attendance logs.</p>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Filter Registers
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Student Search */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Student</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search name/roll..."
                className="block w-full rounded-xl border border-gray-200 pl-9 pr-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Class Filter */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Class</label>
            <select
              value={classFilter || ''}
              onChange={(e) => setClassFilter(e.target.value ? Number(e.target.value) : undefined)}
              className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 bg-white"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.class_name} ({c.section})
                </option>
              ))}
            </select>
          </div>

          {/* Subject Filter */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Subject</label>
            <select
              value={subjectFilter || ''}
              onChange={(e) => setSubjectFilter(e.target.value ? Number(e.target.value) : undefined)}
              className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 bg-white"
            >
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date Start */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
            />
          </div>

          {/* Date End */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
            />
          </div>
        </div>
      </div>

      {/* Table grid */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex h-60 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50/70">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Student Name</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Roll Number</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject Course</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Marked By</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredRecords.length > 0 ? (
                    filteredRecords.map((rec) => {
                      const student = maps.students.get(rec.student_id)
                      const subjectName = maps.subjects.get(rec.subject_id)
                      const teacherName = maps.teachers.get(rec.teacher_id)
                      return (
                        <tr key={rec.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-semibold">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              {rec.date}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                            {student?.name || `Student #${rec.student_id}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold uppercase">
                            {student?.roll || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                            {subjectName || `Subject #${rec.subject_id}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                            {teacherName || `Teacher #${rec.teacher_id}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(rec.status)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleEditClick(rec)}
                              className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-gray-500 text-sm font-medium">
                        No attendance logs found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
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
          </>
        )}
      </div>

      {/* Edit Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary-500" />
                Update Attendance
              </h3>
              <button onClick={() => setEditingRecord(null)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Student</label>
                <p className="text-sm font-bold text-gray-900">
                  {maps.students.get(editingRecord.student_id)?.name || `Student #${editingRecord.student_id}`}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AttendanceStatus)}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="LATE">Late</option>
                  <option value="EXCUSED">Excused</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition duration-150 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
