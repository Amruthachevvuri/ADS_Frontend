export interface AuditLog {
  id: number
  user_id: number | null
  action: string
  ip_address: string | null
  details: string | null
  created_at: string
}

export interface AuditLogListResponse {
  items: AuditLog[]
  total: number
  page: number
  limit: number
  pages: number
}
