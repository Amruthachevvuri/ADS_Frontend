export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'

export interface AttendanceRecordInput {
  student_id: number
  status: AttendanceStatus
}

export interface BulkAttendanceMarkInput {
  subject_id: number
  date: string
  records: AttendanceRecordInput[]
}

export interface AttendanceUpdateInput {
  status: AttendanceStatus
}

export interface AttendanceResponse {
  id: number
  student_id: number
  teacher_id: number
  subject_id: number
  date: string
  status: AttendanceStatus
  created_at: string
  updated_at: string
  student_name?: string
  roll_number?: string
  subject_name?: string
  teacher_name?: string
}

export interface AttendanceListResponse {
  items: AttendanceResponse[]
  total: number
  page: number
  limit: number
  pages: number
}
