export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface LeaveCreateInput {
  start_date: string
  end_date: string
  reason: string
}

export interface LeaveReviewInput {
  status: 'APPROVED' | 'REJECTED'
  review_comments?: string
}

export interface LeaveResponse {
  id: number
  student_id: number
  start_date: string
  end_date: string
  reason: string
  status: LeaveStatus
  reviewed_by: number | null
  review_comments: string | null
  created_at: string
  updated_at: string
}

export interface LeaveListResponse {
  items: LeaveResponse[]
  total: number
  page: number
  limit: number
  pages: number
}
