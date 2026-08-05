import { useEffect, useState } from 'react'
import { leaveService } from '../../services/leave'
import { classService } from '../../services/class'
import api from '../../services/api'
import type { LeaveResponse, LeaveStatus } from '../../types/leave'
import type { ClassModel } from '../../types/class'
import {
  Loader2,
  X,
  Calendar,
  CheckCircle,
  XCircle,
  FileText,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function TeacherLeaves() {
  const [leaves, setLeaves] = useState<LeaveResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [classes, setClasses] = useState<ClassModel[]>([])

  // Lookup maps
  const [studentMap, setStudentMap] = useState<Map<number, { name: string; roll: string }>>(new Map())

  // Pagination & Filtering
  const [statusFilter, setStatusFilter] = useState('')
  const [classFilter, setClassFilter] = useState<number | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Review Modal State
  const [reviewRequest, setReviewRequest] = useState<LeaveResponse | null>(null)
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'REJECTED'>('APPROVED')
  const [comments, setComments] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Load lookup mappings
  const loadLookups = async () => {
    try {
      const clsData = await classService.listClasses(1, 100)
      setClasses(clsData.items)

      const studentsRes = await api.get('/students?limit=100')
      const students = studentsRes.data.data.items || []
      const sMap = new Map<number, { name: string; roll: string }>()
      students.forEach((s: any) => sMap.set(s.id, { name: s.name, roll: s.roll_number }))
      setStudentMap(sMap)
    } catch (error) {
      console.error('Failed to load leave details lookup mapping:', error)
    }
  }

  // Load paginated leaves list
  const loadLeavesList = async (currentPage: number, stat?: string, clsId?: number) => {
    try {
      setLoading(true)
      const data = await leaveService.listLeaves(currentPage, 10, undefined, stat || undefined, clsId)
      setLeaves(data.items)
      setTotalPages(data.pages)
    } catch (error) {
      console.error('Failed to load leave requests:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLookups()
  }, [])

  useEffect(() => {
    loadLeavesList(page, statusFilter, classFilter)
  }, [page, statusFilter, classFilter])

  const handleReviewClick = (req: LeaveResponse) => {
    setReviewRequest(req)
    setReviewStatus(req.status === 'REJECTED' ? 'REJECTED' : 'APPROVED')
    setComments(req.review_comments || '')
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reviewRequest) return
    setSubmitting(true)
    try {
      await leaveService.reviewLeave(reviewRequest.id, {
        status: reviewStatus,
        review_comments: comments || undefined,
      })
      toast.success(`Leave request ${reviewStatus.toLowerCase()} successfully!`)
      setReviewRequest(null)
      loadLeavesList(page, statusFilter, classFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to review leave request'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status: LeaveStatus) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700">Pending</span>
      case 'APPROVED':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-700">Approved</span>
      case 'REJECTED':
        return <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700">Rejected</span>
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Leave Requests</h1>
        <p className="text-sm text-gray-500 mt-1">Review and manage student leave applications.</p>
      </div>

      {/* Control Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-2xl">
          {/* Status filter */}
          <div className="relative w-full sm:w-60">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Filter className="h-4 w-4" />
            </span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Class Filter */}
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Filter className="h-4 w-4" />
            </span>
            <select
              value={classFilter || ''}
              onChange={(e) => {
                setClassFilter(e.target.value ? Number(e.target.value) : undefined)
                setPage(1)
              }}
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 bg-white"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.class_name} ({c.section})
                </option>
              ))}
            </select>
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
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Roll Number</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Leave Duration</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {leaves.length > 0 ? (
                    leaves.map((leave) => {
                      const student = studentMap.get(leave.student_id)
                      return (
                        <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">#{leave.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{student?.name || `Student #${leave.student_id}`}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold uppercase">{student?.roll || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              {leave.start_date} to {leave.end_date}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 font-medium max-w-xs truncate">{leave.reason}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(leave.status)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleReviewClick(leave)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-primary-600 hover:bg-primary-50 rounded-xl transition duration-150"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Review
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-gray-500 text-sm font-medium">
                        No leave applications found.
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

      {/* Review Modal */}
      {reviewRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Review Leave Request</h3>
              <button onClick={() => setReviewRequest(null)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-0.5">Student</label>
                <p className="text-sm font-bold text-gray-900">
                  {studentMap.get(reviewRequest.student_id)?.name || `Student #${reviewRequest.student_id}`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-0.5">Start Date</label>
                  <p className="text-sm text-gray-900 font-semibold">{reviewRequest.start_date}</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-0.5">End Date</label>
                  <p className="text-sm text-gray-900 font-semibold">{reviewRequest.end_date}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-0.5">Reason</label>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100 leading-relaxed font-medium">
                  {reviewRequest.reason}
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Decision</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setReviewStatus('APPROVED')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-bold border transition duration-150 ${
                      reviewStatus === 'APPROVED'
                        ? 'bg-green-50 border-green-200 text-green-700 ring-2 ring-green-500/20'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewStatus('REJECTED')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-bold border transition duration-150 ${
                      reviewStatus === 'REJECTED'
                        ? 'bg-red-50 border-red-200 text-red-700 ring-2 ring-red-500/20'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Review Comments</label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Provide remarks or reason for rejection/approval..."
                  rows={3}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setReviewRequest(null)}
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
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
