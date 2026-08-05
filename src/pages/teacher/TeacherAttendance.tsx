import { useEffect, useState } from 'react'
import { attendanceService } from '../../services/attendance'
import { departmentService } from '../../services/department'
import { classService } from '../../services/class'
import { subjectService } from '../../services/subject'
import api from '../../services/api'
import type { AttendanceStatus } from '../../types/attendance'
import type { Department } from '../../types/department'
import type { ClassModel } from '../../types/class'
import type { Subject } from '../../types/subject'
import {
  Check,
  Loader2,
  Calendar,
  UserCheck,
  Building,
  GraduationCap,
  BookOpen,
  ClipboardList,
} from 'lucide-react'
import toast from 'react-hot-toast'

interface RosterStudent {
  id: number
  name: string
  roll_number: string
  status: AttendanceStatus
}

export default function TeacherAttendance() {
  // Selections
  const [departments, setDepartments] = useState<Department[]>([])
  const [classes, setClasses] = useState<ClassModel[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])

  const [selectedDept, setSelectedDept] = useState<number>(0)
  const [selectedClass, setSelectedClass] = useState<number>(0)
  const [selectedSubject, setSelectedSubject] = useState<number>(0)
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])

  // Roster
  const [roster, setRoster] = useState<RosterStudent[]>([])
  const [rosterLoading, setRosterLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Load selection guides on mount
  useEffect(() => {
    async function loadSelectors() {
      try {
        const deptRes = await departmentService.listDepartments(1, 100)
        setDepartments(deptRes.items)

        const classRes = await classService.listClasses(1, 100)
        setClasses(classRes.items)

        const subjectRes = await subjectService.listSubjects(1, 100)
        setSubjects(subjectRes.items)
      } catch (error) {
        console.error('Failed to load forms filters:', error)
      }
    }
    loadSelectors()
  }, [])

  // Filter classes based on department, and subjects based on department/class
  const filteredClasses = classes.filter((c) => !selectedDept || c.department_id === selectedDept)
  const filteredSubjects = subjects.filter(
    (s) =>
      (!selectedDept || s.department_id === selectedDept) &&
      (!selectedClass || s.class_id === selectedClass)
  )

  const handleLoadRoster = async () => {
    if (!selectedClass) {
      toast.error('Please select a class cohort first!')
      return
    }
    if (!selectedSubject) {
      toast.error('Please select a subject first!')
      return
    }
    if (!selectedDate) {
      toast.error('Please select a session date!')
      return
    }

    try {
      setRosterLoading(true)
      // Fetch students in this class
      const studentsRes = await api.get(`/students?limit=100&class_id=${selectedClass}`)
      const studentItems = studentsRes.data.data.items || []

      if (studentItems.length === 0) {
        toast.error('No students enrolled in this class cohort.')
        setRoster([])
        return
      }

      // Check if attendance is already marked for this class/subject on this date
      const attendanceRes = await attendanceService.listAttendance(
        1,
        100,
        undefined,
        undefined,
        selectedSubject,
        selectedClass,
        selectedDate,
        selectedDate
      )

      const markedLogs = attendanceRes.items || []
      const markedMap = new Map<number, AttendanceStatus>()
      markedLogs.forEach((log) => markedMap.set(log.student_id, log.status))

      const mappedRoster = studentItems.map((s: any) => ({
        id: s.id,
        name: s.name,
        roll_number: s.roll_number,
        status: markedMap.get(s.id) || 'PRESENT', // Default roster to present
      }))

      setRoster(mappedRoster)
      if (markedLogs.length > 0) {
        toast.success('Loaded existing marked session records for this date.')
      } else {
        toast('Loaded new session attendance register (defaulted to Present).')
      }
    } catch (error) {
      console.error('Failed to load class roster:', error)
      toast.error('Failed to retrieve classroom student roster.')
    } finally {
      setRosterLoading(false)
    }
  }

  const handleStatusChange = (studentId: number, status: AttendanceStatus) => {
    setRoster((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    )
  }

  const handleMarkAllPresent = () => {
    setRoster((prev) => prev.map((s) => ({ ...s, status: 'PRESENT' })))
    toast.success('Marked all students as Present')
  }

  const handleMarkAllAbsent = () => {
    setRoster((prev) => prev.map((s) => ({ ...s, status: 'ABSENT' })))
    toast.success('Marked all students as Absent')
  }

  const handleSubmitAttendance = async () => {
    if (roster.length === 0) return
    setSubmitting(true)
    try {
      const payload = {
        subject_id: selectedSubject,
        date: selectedDate,
        records: roster.map((s) => ({
          student_id: s.id,
          status: s.status,
        })),
      }
      await attendanceService.markBulkAttendance(payload)
      toast.success('Attendance register submitted successfully!')
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to submit attendance register'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Mark Attendance</h1>
        <p className="text-sm text-gray-500 mt-1">Roll call register for classroom lectures.</p>
      </div>

      {/* Guide Filters Section */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
        <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-primary-500" />
          Lecture Session Configuration
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Department Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Department</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Building className="h-4 w-4" />
              </span>
              <select
                value={selectedDept}
                onChange={(e) => {
                  setSelectedDept(Number(e.target.value))
                  setSelectedClass(0)
                  setSelectedSubject(0)
                  setRoster([])
                }}
                className="block w-full rounded-xl border border-gray-200 pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-white"
              >
                <option value={0}>Choose Department...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Class Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Class Group</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <GraduationCap className="h-4 w-4" />
              </span>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(Number(e.target.value))
                  setSelectedSubject(0)
                  setRoster([])
                }}
                className="block w-full rounded-xl border border-gray-200 pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-white"
              >
                <option value={0}>Choose Class...</option>
                {filteredClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.class_name} ({c.section})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subject Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Subject Course</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <BookOpen className="h-4 w-4" />
              </span>
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(Number(e.target.value))
                  setRoster([])
                }}
                className="block w-full rounded-xl border border-gray-200 pl-9 pr-3 py-2.5 text-sm text-gray-900 bg-white"
              >
                <option value={0}>Choose Subject...</option>
                {filteredSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Session Date</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Calendar className="h-4 w-4" />
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value)
                  setRoster([])
                }}
                className="block w-full rounded-xl border border-gray-200 pl-9 pr-3 py-2 text-sm text-gray-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleLoadRoster}
            className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-6 rounded-xl shadow transition duration-150 text-sm flex items-center gap-1.5"
          >
            Load Student List
          </button>
        </div>
      </div>

      {/* Student Roster Sheet */}
      {rosterLoading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 flex justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
        </div>
      ) : roster.length > 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden space-y-6">
          {/* Roster Controls */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Student Register Sheet</h3>
              <p className="text-xs text-gray-400 mt-0.5">Toggle student presence status indicators.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkAllPresent}
                className="text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                Mark All Present
              </button>
              <button
                onClick={handleMarkAllAbsent}
                className="text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Roster Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/70">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider w-1/12">ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider w-3/12">Student Name</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider w-2/12">Roll Number</th>
                  <th className="px-6 py-3.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider w-6/12">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {roster.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-400 font-semibold">#{student.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-gray-400" />
                      {student.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold uppercase">{student.roll_number}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex rounded-xl border border-gray-100 p-1 bg-gray-50/50 gap-1">
                        {[
                          { key: 'PRESENT', label: 'Present', color: 'bg-green-500 text-white' },
                          { key: 'ABSENT', label: 'Absent', color: 'bg-red-500 text-white' },
                          { key: 'LATE', label: 'Late', color: 'bg-yellow-500 text-white' },
                          { key: 'EXCUSED', label: 'Excused', color: 'bg-gray-600 text-white' },
                        ].map((btn) => {
                          const active = student.status === btn.key
                          return (
                            <button
                              key={btn.key}
                              type="button"
                              onClick={() => handleStatusChange(student.id, btn.key as AttendanceStatus)}
                              className={`px-3 py-1 text-xs font-bold rounded-lg transition duration-150 ${
                                active ? btn.color : 'text-gray-500 hover:bg-white'
                              }`}
                            >
                              {btn.label}
                            </button>
                          )
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Submit Actions */}
          <div className="px-6 py-4 bg-gray-50/70 border-t border-gray-100 flex justify-end">
            <button
              onClick={handleSubmitAttendance}
              disabled={submitting}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-6 rounded-xl shadow transition duration-150 text-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Submit Attendance Register
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-500 text-sm font-medium">
          Select class, subject, and click "Load Student Roster" to start roll call register sheet.
        </div>
      )}
    </div>
  )
}
