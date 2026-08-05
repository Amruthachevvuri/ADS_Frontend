import api from './api'
import type {
  Department,
  DepartmentCreateInput,
  DepartmentUpdateInput,
  DepartmentListResponse,
} from '../types/department'

export const departmentService = {
  listDepartments: async (
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Promise<DepartmentListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (search) {
      params.append('search', search)
    }

    const response = await api.get(`/departments?${params.toString()}`)
    return response.data.data
  },

  getDepartment: async (id: number): Promise<Department> => {
    const response = await api.get(`/departments/${id}`)
    return response.data.data
  },

  createDepartment: async (data: DepartmentCreateInput): Promise<Department> => {
    const response = await api.post('/departments', data)
    return response.data.data
  },

  updateDepartment: async (id: number, data: DepartmentUpdateInput): Promise<Department> => {
    const response = await api.put(`/departments/${id}`, data)
    return response.data.data
  },

  deleteDepartment: async (id: number): Promise<void> => {
    await api.delete(`/departments/${id}`)
  },
}
