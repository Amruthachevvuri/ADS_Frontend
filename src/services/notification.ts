import api from './api'
import type { Notification, NotificationListResponse } from '../types/notification'

export const notificationService = {
  listNotifications: async (
    page: number = 1,
    limit: number = 10,
    unreadOnly: boolean = false
  ): Promise<NotificationListResponse> => {
    const params = new URLSearchParams()
    params.append('page', page.toString())
    params.append('limit', limit.toString())
    params.append('unread_only', unreadOnly.toString())

    const response = await api.get(`/notifications?${params.toString()}`)
    return response.data.data
  },

  markAsRead: async (id: number): Promise<Notification> => {
    const response = await api.put(`/notifications/${id}/read`)
    return response.data.data
  },

  markAllAsRead: async (): Promise<void> => {
    await api.put('/notifications/read-all')
  },

  deleteNotification: async (id: number): Promise<void> => {
    await api.delete(`/notifications/${id}`)
  },
}
