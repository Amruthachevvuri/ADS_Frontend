import { useEffect, useState } from 'react'
import { notificationService } from '../../services/notification'
import type { Notification } from '../../types/notification'
import {
  Bell,
  CheckSquare,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadOnly, setUnreadOnly] = useState(false)

  // Pagination
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const loadAlerts = async (currentPage: number, unread: boolean) => {
    try {
      setLoading(true)
      const data = await notificationService.listNotifications(currentPage, 10, unread)
      setNotifications(data.items)
      setTotalPages(data.pages)
      setTotalItems(data.total)
    } catch (error) {
      console.error('Failed to load notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAlerts(page, unreadOnly)
  }, [page, unreadOnly])

  const handleMarkRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id)
      loadAlerts(page, unreadOnly)
    } catch (error) {
      console.error('Failed to mark read:', error)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead()
      toast.success('All notifications marked as read!')
      setPage(1)
      loadAlerts(1, unreadOnly)
    } catch (error) {
      console.error('Failed to mark all read:', error)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await notificationService.deleteNotification(id)
      toast.success('Notification deleted')
      loadAlerts(page, unreadOnly)
    } catch (error) {
      console.error('Failed to delete alert:', error)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Notifications Feed</h1>
          <p className="text-sm text-gray-500 mt-1">Review alerts, updates, and messages.</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={handleMarkAllRead}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-semibold py-2.5 px-4 rounded-xl shadow-sm transition duration-150 text-sm disabled:opacity-50"
          >
            <CheckSquare className="h-5 w-5 text-gray-400" />
            Mark all read
          </button>
        </div>
      </div>

      {/* Control filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-400 uppercase flex items-center gap-1">
            <Filter className="h-4 w-4" /> Filter Status
          </span>
          <div className="flex rounded-xl border border-gray-100 p-1 bg-gray-50/50 gap-1">
            <button
              onClick={() => {
                setUnreadOnly(false)
                setPage(1)
              }}
              className={`px-3.5 py-1 text-xs font-bold rounded-lg transition duration-150 ${
                !unreadOnly ? 'bg-white text-gray-900 shadow-sm border border-gray-100/50' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              All Alerts
            </button>
            <button
              onClick={() => {
                setUnreadOnly(true)
                setPage(1)
              }}
              className={`px-3.5 py-1 text-xs font-bold rounded-lg transition duration-150 ${
                unreadOnly ? 'bg-white text-gray-900 shadow-sm border border-gray-100/50' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Unread Only
            </button>
          </div>
        </div>

        <div className="text-sm font-semibold text-gray-500">
          Total: {totalItems}
        </div>
      </div>

      {/* Notification items */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
        {loading ? (
          <div className="flex h-60 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : notifications.length > 0 ? (
          <>
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.is_read && handleMarkRead(notif.id)}
                className={`p-5 flex items-start gap-4 hover:bg-gray-50/30 transition-colors cursor-pointer relative ${
                  !notif.is_read ? 'bg-primary-50/10' : ''
                }`}
              >
                {/* Status Dot */}
                {!notif.is_read && (
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary-600 rounded-full" />
                )}

                <div className="p-2.5 bg-gray-50 rounded-xl shrink-0 text-gray-400">
                  <Bell className="h-5 w-5" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <p className={`text-sm ${!notif.is_read ? 'font-extrabold text-gray-900' : 'font-bold text-gray-700'}`}>
                      {notif.title}
                    </p>
                    <span className="text-xs text-gray-400 font-semibold">{new Date(notif.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-600 font-medium leading-relaxed max-w-4xl">{notif.message}</p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(notif.id)
                  }}
                  className="text-gray-400 hover:text-red-500 p-2 rounded-xl hover:bg-red-50/50 transition duration-150 shrink-0 self-center"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}

            {/* Paging */}
            {totalPages > 1 && (
              <div className="bg-gray-50/70 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-900 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <div className="text-sm font-semibold text-gray-500">
                  Page {page} of {totalPages}
                </div>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-900 disabled:opacity-50"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="p-12 text-center text-gray-500 text-sm font-medium">
            No notifications found in your feed history.
          </div>
        )}
      </div>
    </div>
  )
}
