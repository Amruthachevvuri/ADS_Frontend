import api from './api'
import type {
  ClassModel,
  ClassCreateInput,
  ClassUpdateInput,
  ClassListResponse,
} from '../types/class'

export const classService = {
  listClasses: async (
    page: number = 1,
    limit: number = 10,
    search?: string,
    departmentId?: number
  ): Promise<ClassListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (search) {
      params.append('search', search)
    }
    if (departmentId) {
      params.append('department_id', departmentId.toString())
    }

    const response = await api.get(`/classes?${params.toString()}`)
    return response.data.data
  },

  getClass: async (id: number): Promise<ClassModel> => {
    const response = await api.get(`/classes/${id}`)
    return response.data.data
  },

  createClass: async (data: ClassCreateInput): Promise<ClassModel> => {
    const response = await api.post('/classes', data)
    return response.data.data
  },

  updateClass: async (id: number, data: ClassUpdateInput): Promise<ClassModel> => {
    const response = await api.put(`/classes/${id}`, data)
    return response.data.data
  },

  deleteClass: async (id: number): Promise<void> => {
    await api.delete(`/classes/${id}`)
  },
}
