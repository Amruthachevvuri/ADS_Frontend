import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { notificationService } from '../../services/notification'
import type { Notification } from '../../types/notification'
import { Bell, CheckSquare, Trash, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'

export default function HeaderNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const dropdownRef = useRef<HTMLDivElement>(null)

  const fetchAlerts = async () => {
    try {
      const data = await notificationService.listNotifications(1, 5)
      setNotifications(data.items)
      
      // Calculate count from the list (or query unreadOnly)
      const countRes = await notificationService.listNotifications(1, 100, true)
      setUnreadCount(countRes.total)
    } catch (error) {
      console.error('Failed to poll notifications:', error)
    }
  }

  useEffect(() => {
    fetchAlerts()
    
    // Poll notifications every 30 seconds for live feel
    const interval = setInterval(() => {
      fetchAlerts()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggle = () => {
    setIsOpen(!isOpen)
    if (!isOpen) {
      fetchAlerts() // Refresh list on open
    }
  }

  const handleMarkRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id)
      fetchAlerts()
    } catch (error) {
      console.error('Failed to mark read:', error)
    }
  }

  const handleMarkAllRead = async () => {
    setLoading(true)
    try {
      await notificationService.markAllAsRead()
      toast.success('All alerts marked read')
      fetchAlerts()
    } catch (error) {
      console.error('Failed to read all:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent triggering click on the list item
    try {
      await notificationService.deleteNotification(id)
      fetchAlerts()
    } catch (error) {
      console.error('Failed to delete notification:', error)
    }
  }

  const getDetailsPageLink = () => {
    if (!user) return '/login'
    if (user.role === 'ADMIN') return '/admin/notifications'
    if (user.role === 'STUDENT') return '/student/notifications'
    return '/teacher/dashboard' // Teachers don't have dedicated alerts route, they view in navbar
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={handleToggle}
        className="relative p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition duration-150 focus:outline-none"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs font-bold leading-none bg-red-500 text-white transform translate-x-1/3 -translate-y-1/3">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Floating Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="px-4 py-3 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
            <span className="text-sm font-bold text-gray-900">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                disabled={loading}
                className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckSquare className="h-3 w-3" />}
                Mark all read
              </button>
            )}
          </div>

          {/* List items */}
          <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
            {notifications.length > 0 ? (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.is_read && handleMarkRead(notif.id)}
                  className={`p-4 flex items-start justify-between gap-2 hover:bg-gray-50/50 transition-colors cursor-pointer ${
                    !notif.is_read ? 'bg-primary-50/20' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <p className={`text-xs ${!notif.is_read ? 'font-bold text-gray-900' : 'font-semibold text-gray-600'}`}>
                      {notif.title}
                    </p>
                    <p className="text-xs text-gray-500 leading-normal font-medium">{notif.message}</p>
                  </div>
                  <button
                    onClick={(e) => handleDelete(notif.id, e)}
                    className="text-gray-400 hover:text-red-500 p-0.5 rounded transition-colors"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-gray-400 font-semibold">
                No notifications to display.
              </div>
            )}
          </div>

          {/* View All link */}
          {user && (user.role === 'ADMIN' || user.role === 'STUDENT') && (
            <Link
              to={getDetailsPageLink()}
              onClick={() => setIsOpen(false)}
              className="block text-center py-2.5 bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors border-t border-gray-100"
            >
              View all notifications
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
