import { useEffect, useState } from 'react'
import { reportService } from '../../services/report'
import { classService } from '../../services/class'
import { subjectService } from '../../services/subject'
import api from '../../services/api'
import type { ClassReportResponse, StudentReportResponse } from '../../types/report'
import type { ClassModel } from '../../types/class'
import type { Subject } from '../../types/subject'
import {
  FileText,
  Loader2,
  Users,
  GraduationCap,
  TrendingUp,
  Award,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react'
import toast from 'react-hot-toast'

interface StudentListItem {
  id: number
  name: string
  roll_number: string
}

export default function AdminReports() {
  const [activeTab, setActiveTab] = useState<'CLASS' | 'STUDENT'>('CLASS')

  // Shared Filters
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Class Report State
  const [classes, setClasses] = useState<ClassModel[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedClass, setSelectedClass] = useState<number>(0)
  const [selectedSubject, setSelectedSubject] = useState<number>(0)
  const [classReport, setClassReport] = useState<ClassReportResponse | null>(null)

  // Student Report State
  const [studentsList, setStudentsList] = useState<StudentListItem[]>([])
  const [selectedStudent, setSelectedStudent] = useState<number>(0)
  const [studentReport, setStudentReport] = useState<StudentReportResponse | null>(null)

  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)

  // Fetch initial filters lists
  useEffect(() => {
    async function loadFiltersData() {
      try {
        setInitialLoading(true)
        const classRes = await classService.listClasses(1, 100)
        setClasses(classRes.items)

        const subjectRes = await subjectService.listSubjects(1, 100)
        setSubjects(subjectRes.items)

        const studentRes = await api.get('/students?limit=100')
        setStudentsList(
          (studentRes.data.data.items || []).map((s: any) => ({
            id: s.id,
            name: s.name,
            roll_number: s.roll_number,
          }))
        )
      } catch (error) {
        console.error('Failed to load filters list:', error)
      } finally {
        setInitialLoading(false)
      }
    }
    loadFiltersData()
  }, [])

  const handleGenerateClassReport = async () => {
    if (!selectedClass) {
      toast.error('Please select a class group cohort!')
      return
    }
    setLoading(true)
    try {
      const data = await reportService.getClassReport(
        selectedClass,
        selectedSubject || undefined,
        startDate || undefined,
        endDate || undefined
      )
      setClassReport(data)
      toast.success('Class report generated successfully!')
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to generate report'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateStudentReport = async () => {
    if (!selectedStudent) {
      toast.error('Please select a student!')
      return
    }
    setLoading(true)
    try {
      const data = await reportService.getStudentReport(
        selectedStudent,
        startDate || undefined,
        endDate || undefined
      )
      setStudentReport(data)
      toast.success('Student report generated successfully!')
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to generate report'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Attendance Reports</h1>
        <p className="text-sm text-gray-500 mt-1">Review presence rates and analyze student logs.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-6">
        <button
          onClick={() => {
            setActiveTab('CLASS')
            setStartDate('')
            setEndDate('')
          }}
          className={`pb-4 text-sm font-bold border-b-2 transition-colors duration-150 ${
            activeTab === 'CLASS'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          Class Cohort Report
        </button>
        <button
          onClick={() => {
            setActiveTab('STUDENT')
            setStartDate('')
            setEndDate('')
          }}
          className={`pb-4 text-sm font-bold border-b-2 transition-colors duration-150 ${
            activeTab === 'STUDENT'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          Individual Student Report
        </button>
      </div>

      {/* Class Tab deck */}
      {activeTab === 'CLASS' && (
        <div className="space-y-6">
          {/* Inputs Section */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-primary-500" />
              Configure Class Report Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(Number(e.target.value))}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none"
                >
                  <option value={0}>Choose Class...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name} ({c.section})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Subject (Optional)</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(Number(e.target.value))}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none"
                >
                  <option value={0}>All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
                />
              </div>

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

            <div className="flex justify-end pt-2">
              <button
                onClick={handleGenerateClassReport}
                disabled={loading}
                className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-6 rounded-xl shadow transition duration-150 text-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Generate Report
              </button>
            </div>
          </div>

          {/* Results Block */}
          {classReport && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden space-y-6">
              <div className="p-6 border-b border-gray-100 flex items-center gap-2">
                <Users className="h-5 w-5 text-primary-500" />
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{classReport.class_name} Cohort Report</h3>
                  <p className="text-xs text-gray-400">Roster overview with student statistics.</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-gray-50/70">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Roll Number</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Student Name</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Sessions</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Present/Late</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Absent</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Excused</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {classReport.students_metrics.map((m) => (
                      <tr key={m.student_id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-primary-600 uppercase">{m.roll_number}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                          {m.first_name} {m.last_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">{m.total_sessions}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">{m.present + m.late}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-bold">{m.absent}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">{m.excused}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-extrabold ${
                                m.percentage >= 75 ? 'text-green-600' : 'text-red-500'
                              }`}
                            >
                              {m.percentage}%
                            </span>
                            {m.percentage < 75 && <AlertCircle className="h-4 w-4 text-red-500" />}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student Tab deck */}
      {activeTab === 'STUDENT' && (
        <div className="space-y-6">
          {/* Inputs Section */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary-500" />
              Configure Student Report Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Student</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(Number(e.target.value))}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none"
                >
                  <option value={0}>Choose Student...</option>
                  {studentsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.roll_number})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
                />
              </div>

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

            <div className="flex justify-end pt-2">
              <button
                onClick={handleGenerateStudentReport}
                disabled={loading}
                className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-6 rounded-xl shadow transition duration-150 text-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Generate Report
              </button>
            </div>
          </div>

          {/* Results Summary Card */}
          {studentReport && (
            <div className="space-y-6">
              {/* Overall Profile KPI */}
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {studentReport.first_name} {studentReport.last_name} Report Card
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 uppercase font-semibold">
                    Roll Number: {studentReport.roll_number}
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-gray-50/50 border border-gray-100 px-6 py-4 rounded-2xl w-full sm:w-auto">
                  <div
                    className={`p-3 rounded-xl ${
                      studentReport.overall_percentage >= 75
                        ? 'bg-green-100 text-green-600'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {studentReport.overall_percentage >= 75 ? (
                      <Award className="h-6 w-6" />
                    ) : (
                      <TrendingUp className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Overall attendance</p>
                    <p className="text-2xl font-extrabold text-gray-900">
                      {studentReport.overall_percentage}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Subject wise Metrics Table */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary-500" />
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Subject-wise Presence breakdowns</h3>
                    <p className="text-xs text-gray-400">Class sessions record breakdown for all registered subjects.</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/70">
                      <tr>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject Code</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject Name</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Sessions</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Present/Late</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Absent</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Excused</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Attendance Rate</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {studentReport.subject_wise_metrics.map((m) => (
                        <tr key={m.subject_id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-primary-600 uppercase">
                            {m.subject_code}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{m.subject_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">{m.total_sessions}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">{m.present + m.late}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-bold">{m.absent}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">{m.excused}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-extrabold ${
                                  m.percentage >= 75 ? 'text-green-600' : 'text-red-500'
                                }`}
                              >
                                {m.percentage}%
                              </span>
                              {m.percentage < 75 && <AlertCircle className="h-4 w-4 text-red-500" />}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
