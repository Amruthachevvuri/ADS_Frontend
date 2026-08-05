export interface ClassModel {
  id: number
  class_name: string
  section: string
  year: number
  semester: number
  department_id: number
  academic_year?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ClassCreateInput {
  class_name: string
  section: string
  year: number
  semester: number
  department_id: number
  academic_year?: string
  is_active?: boolean
}

export interface ClassUpdateInput {
  class_name?: string
  section?: string
  year?: number
  semester?: number
  department_id?: number
  academic_year?: string
  is_active?: boolean
}

export interface ClassListResponse {
  items: ClassModel[]
  total: number
  page: number
  limit: number
  pages: number
}
