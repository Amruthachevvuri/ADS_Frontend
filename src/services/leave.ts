import api from './api'
import type {
  LeaveCreateInput,
  LeaveReviewInput,
  LeaveResponse,
  LeaveListResponse,
} from '../types/leave'

export const leaveService = {
  listLeaves: async (
    page: number = 1,
    limit: number = 10,
    studentId?: number,
    statusFilter?: string,
    classId?: number
  ): Promise<LeaveListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (studentId) params.append('student_id', studentId.toString())
    if (statusFilter) params.append('status_filter', statusFilter)
    if (classId) params.append('class_id', classId.toString())

    const response = await api.get(`/leaves?${params.toString()}`)
    return response.data.data
  },

  getLeaveRequest: async (id: number): Promise<LeaveResponse> => {
    const response = await api.get(`/leaves/${id}`)
    return response.data.data
  },

  submitLeave: async (data: LeaveCreateInput): Promise<LeaveResponse> => {
    const response = await api.post('/leaves', data)
    return response.data.data
  },

  reviewLeave: async (id: number, data: LeaveReviewInput): Promise<LeaveResponse> => {
    const response = await api.put(`/leaves/${id}/review`, data)
    return response.data.data
  },
}
