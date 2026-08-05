export interface Department {
  id: number
  name: string
  code: string
  created_at: string
  updated_at: string
}

export interface DepartmentCreateInput {
  name: string
  code: string
}

export interface DepartmentUpdateInput {
  name?: string
  code?: string
}

export interface DepartmentListResponse {
  items: Department[]
  total: number
  page: number
  limit: number
  pages: number
}
