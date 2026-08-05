import api from './api'
import type {
  Student,
  StudentCreateInput,
  StudentUpdateInput,
  StudentListResponse,
} from '../types/student'

export const studentService = {
  listStudents: async (
    page: number = 1,
    limit: number = 10,
    search?: string,
    departmentId?: number,
    classId?: number
  ): Promise<StudentListResponse> => {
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

    const response = await api.get(`/students?${params.toString()}`)
    return response.data.data
  },

  getStudent: async (id: number): Promise<Student> => {
    const response = await api.get(`/students/${id}`)
    return response.data.data
  },

  createStudent: async (data: StudentCreateInput): Promise<Student> => {
    const response = await api.post('/students', data)
    return response.data.data
  },

  updateStudent: async (id: number, data: StudentUpdateInput): Promise<Student> => {
    const response = await api.put(`/students/${id}`, data)
    return response.data.data
  },

  deleteStudent: async (id: number): Promise<void> => {
    await api.delete(`/students/${id}`)
  },
}
