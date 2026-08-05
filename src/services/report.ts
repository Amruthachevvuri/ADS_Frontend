import api from './api'
import type { ClassReportResponse, StudentReportResponse } from '../types/report'

export const reportService = {
  getClassReport: async (
    classId: number,
    subjectId?: number,
    startDate?: string,
    endDate?: string
  ): Promise<ClassReportResponse> => {
    const params = new URLSearchParams()
    if (subjectId) params.append('subject_id', subjectId.toString())
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await api.get(`/reports/class/${classId}?${params.toString()}`)
    return response.data.data
  },

  getStudentReport: async (
    studentId: number,
    startDate?: string,
    endDate?: string
  ): Promise<StudentReportResponse> => {
    const params = new URLSearchParams()
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await api.get(`/reports/student/${studentId}?${params.toString()}`)
    return response.data.data
  },
}
