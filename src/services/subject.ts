import api from './api'
import type {
  Subject,
  SubjectCreateInput,
  SubjectUpdateInput,
  SubjectListResponse,
} from '../types/subject'

export const subjectService = {
  listSubjects: async (
    page: number = 1,
    limit: number = 10,
    search?: string,
    departmentId?: number,
    classId?: number,
    teacherId?: number
  ): Promise<SubjectListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (search) {
      params.append('search', search)
    }
    if (departmentId) {
      params.append('department_id', departmentId.toString())
    }
    if (classId) {
      params.append('class_id', classId.toString())
    }
    if (teacherId) {
      params.append('teacher_id', teacherId.toString())
    }

    const response = await api.get(`/subjects?${params.toString()}`)
    return response.data.data
  },

  getSubject: async (id: number): Promise<Subject> => {
    const response = await api.get(`/subjects/${id}`)
    return response.data.data
  },

  createSubject: async (data: SubjectCreateInput): Promise<Subject> => {
    const response = await api.post('/subjects', data)
    return response.data.data
  },

  updateSubject: async (id: number, data: SubjectUpdateInput): Promise<Subject> => {
    const response = await api.put(`/subjects/${id}`, data)
    return response.data.data
  },

  deleteSubject: async (id: number): Promise<void> => {
    await api.delete(`/subjects/${id}`)
  },
}
