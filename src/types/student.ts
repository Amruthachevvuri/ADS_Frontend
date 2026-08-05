export interface StudentClassBrief {
  class_name: string | null
  section: string | null
  year: number | null
  semester: number | null
}

export interface Student {
  id: number
  name: string
  roll_number: string
  department: string | null
  class: StudentClassBrief
}

export interface StudentCreateInput {
  email: string
  password?: string
  roll_number: string
  class_id: number
  department_id: number
  first_name: string
  last_name: string
}

export interface StudentUpdateInput {
  class_id?: number
  department_id?: number
  first_name?: string
  last_name?: string
  is_active?: boolean
}

export interface StudentListResponse {
  items: Student[]
  total: number
  page: number
  limit: number
  pages: number
}
