import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as zod from 'zod'
import { leaveService } from '../../services/leave'
import { useAuth } from '../../hooks/useAuth'
import type { LeaveResponse, LeaveStatus } from '../../types/leave'
import {
  Plus,
  Loader2,
  X,
  Calendar,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Validation Schemas
const leaveSchema = zod
  .object({
    start_date: zod.string().min(1, 'Start date is required'),
    end_date: zod.string().min(1, 'End date is required'),
    reason: zod
      .string()
      .min(5, 'Reason must be at least 5 characters long')
      .max(500, 'Reason must not exceed 500 characters'),
  })
  .refine((data) => new Date(data.start_date) <= new Date(data.end_date), {
    message: 'Start date must be before or equal to end date',
    path: ['end_date'],
  })

export default function StudentLeaves() {
  const { user } = useAuth()
  
  // Resolve student_id safely from the profile details structure
  const studentId =
    user?.profileDetails && 'student_id' in user.profileDetails
      ? user.profileDetails.student_id
      : undefined

  const [leaves, setLeaves] = useState<LeaveResponse[]>([])
  const [loading, setLoading] = useState(true)

  // Pagination
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Request Modal
  const [isOpen, setIsOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      start_date: '',
      end_date: '',
      reason: '',
    },
  })

  // Load personal leaves list
  const loadPersonalLeaves = async (currentPage: number, sid: number) => {
    try {
      setLoading(true)
      const data = await leaveService.listLeaves(currentPage, 10, sid)
      setLeaves(data.items)
      setTotalPages(data.pages)
    } catch (error) {
      console.error('Failed to load leave requests:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (studentId) {
      loadPersonalLeaves(page, Number(studentId))
    }
  }, [page, studentId])

  const handleRequestSubmit = async (values: any) => {
    setSubmitting(true)
    try {
      await leaveService.submitLeave(values)
      toast.success('Leave request submitted successfully!')
      setIsOpen(false)
      reset()
      if (studentId) {
        loadPersonalLeaves(page, Number(studentId))
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to submit leave request'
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Leave Applications</h1>
          <p className="text-sm text-gray-500 mt-1">Submit and track your leave request approvals.</p>
        </div>
        <button
          onClick={() => {
            reset()
            setIsOpen(true)
          }}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow transition duration-150 text-sm self-start sm:self-center"
        >
          <Plus className="h-5 w-5" />
          Request Leave
        </button>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && leaves.length === 0 ? (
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
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Leave Duration</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Reason Details</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Remarks / Comments</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {leaves.length > 0 ? (
                    leaves.map((leave) => (
                      <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">#{leave.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {leave.start_date} to {leave.end_date}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 font-medium max-w-xs truncate">{leave.reason}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(leave.status)}</td>
                        <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                          {leave.review_comments ? (
                            <div className="flex items-center gap-1.5 text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 max-w-xs">
                              <MessageSquare className="h-4 w-4 text-gray-400 shrink-0" />
                              <span className="truncate">{leave.review_comments}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">No comments yet</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-gray-500 text-sm font-medium">
                        No leave requests submitted yet. Click "Request Leave" above to start.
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

      {/* Request Leave Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary-500" />
                Submit Leave Application
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleRequestSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    {...register('start_date')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.start_date ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {errors.start_date && (
                    <p className="mt-1 text-xs text-red-500">{errors.start_date.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    {...register('end_date')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.end_date ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {errors.end_date && (
                    <p className="mt-1 text-xs text-red-500">{errors.end_date.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Reason</label>
                <textarea
                  placeholder="Provide details about why you need this leave request..."
                  {...register('reason')}
                  rows={4}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 placeholder-gray-400 ${
                    errors.reason ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.reason && <p className="mt-1 text-xs text-red-500">{errors.reason.message}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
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
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
