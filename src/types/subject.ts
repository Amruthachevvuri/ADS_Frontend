export interface Subject {
  id: number
  name: string
  code: string
  department_id: number
  class_id: number
  teacher_id: number | null
  created_at: string
  updated_at: string
}

export interface SubjectCreateInput {
  name: string
  code: string
  department_id: number
  class_id: number
  teacher_id?: number | null
}

export interface SubjectUpdateInput {
  name?: string
  code?: string
  department_id?: number
  class_id?: number
  teacher_id?: number | null
}

export interface SubjectListResponse {
  items: Subject[]
  total: number
  page: number
  limit: number
  pages: number
}
