export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT'

export interface UserMe {
  id: number
  email: string
  role: UserRole
  is_active: boolean
}

export interface StudentMe {
  student_id: number
  name: string
  roll_number: string
  email: string
  department: string | null
  class: {
    class_name: string | null
    section: string | null
    year: number | null
    semester: number | null
  } | null
}

export interface TeacherMe {
  teacher_id: number
  employee_id: string
  name: string
  email: string
  department: string | null
  assigned_subjects: Array<{
    id: number
    name: string
    code: string
  }>
}

export interface AuthUser {
  email: string
  role: UserRole
  profileDetails?: StudentMe | TeacherMe | null
}

export interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}
