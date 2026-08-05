import api from './api'
import type {
  Teacher,
  TeacherCreateInput,
  TeacherUpdateInput,
  TeacherListResponse,
} from '../types/teacher'

export const teacherService = {
  listTeachers: async (
    page: number = 1,
    limit: number = 10,
    search?: string,
    departmentId?: number
  ): Promise<TeacherListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (search) {
      params.append('search', search)
    }
    if (departmentId) {
      params.append('department_id', departmentId.toString())
    }

    const response = await api.get(`/teachers?${params.toString()}`)
    return response.data.data
  },

  getTeacher: async (id: number): Promise<Teacher> => {
    const response = await api.get(`/teachers/${id}`)
    return response.data.data
  },

  createTeacher: async (data: TeacherCreateInput): Promise<Teacher> => {
    const response = await api.post('/teachers', data)
    return response.data.data
  },

  updateTeacher: async (id: number, data: TeacherUpdateInput): Promise<Teacher> => {
    const response = await api.put(`/teachers/${id}`, data)
    return response.data.data
  },

  deleteTeacher: async (id: number): Promise<void> => {
    await api.delete(`/teachers/${id}`)
  },
}
