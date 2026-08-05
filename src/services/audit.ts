import api from './api'
import type { AuditLogListResponse } from '../types/audit'

export const auditService = {
  listLogs: async (
    page: number = 1,
    limit: number = 10,
    userId?: number,
    action?: string,
    startDate?: string,
    endDate?: string
  ): Promise<AuditLogListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    if (userId) params.append('user_id', userId.toString())
    if (action) params.append('action', action)
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await api.get(`/audit-logs?${params.toString()}`)
    return response.data.data
  },
}
