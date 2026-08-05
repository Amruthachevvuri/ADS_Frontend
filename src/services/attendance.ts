import api from './api'
import type {
  BulkAttendanceMarkInput,
  AttendanceUpdateInput,
  AttendanceResponse,
  AttendanceListResponse,
} from '../types/attendance'

export const attendanceService = {
  listAttendance: async (
    page: number = 1,
    limit: number = 10,
    studentId?: number,
    teacherId?: number,
    subjectId?: number,
    classId?: number,
    startDate?: string,
    endDate?: string
  ): Promise<AttendanceListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (studentId) params.append('student_id', studentId.toString())
    if (teacherId) params.append('teacher_id', teacherId.toString())
    if (subjectId) params.append('subject_id', subjectId.toString())
    if (classId) params.append('class_id', classId.toString())
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await api.get(`/attendance?${params.toString()}`)
    return response.data.data
  },

  getStudentPercentage: async (studentId: number): Promise<number> => {
    const response = await api.get(`/attendance/student/${studentId}/percentage`)
    return response.data.data.percentage
  },

  markBulkAttendance: async (data: BulkAttendanceMarkInput): Promise<AttendanceResponse[]> => {
    const response = await api.post('/attendance', data)
    return response.data.data
  },

  updateAttendance: async (id: number, data: AttendanceUpdateInput): Promise<AttendanceResponse> => {
    const response = await api.put(`/attendance/${id}`, data)
    return response.data.data
  },
}
