export interface Teacher {
  id: number
  user_id: number
  email: string
  employee_id: string
  department_id: number
  first_name: string
  last_name: string
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

export interface TeacherCreateInput {
  email: string
  password?: string
  employee_id: string
  department_id: number
  first_name: string
  last_name: string
}

export interface TeacherUpdateInput {
  department_id?: number
  first_name?: string
  last_name?: string
  is_active?: boolean
}

export interface TeacherListResponse {
  items: Teacher[]
  total: number
  page: number
  limit: number
  pages: number
}
