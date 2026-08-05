import { useEffect, useState } from 'react'
import { auditService } from '../../services/audit'
import { useAuth } from '../../hooks/useAuth'
import type { AuditLog } from '../../types/audit'
import {
  Settings as SettingsIcon,
  Shield,
  Loader2,
  Calendar,
  Terminal,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'GENERAL' | 'AUDIT'>('GENERAL')

  // UI preferences state (using localStorage mock values)
  const [pollingInterval, setPollingInterval] = useState(() => {
    return localStorage.getItem('ads_polling_interval') || '30'
  })
  const [density, setDensity] = useState(() => {
    return localStorage.getItem('ads_table_density') || 'comfortable'
  })

  // Audit Logs State
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(false)
  const [actionFilter, setActionFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Pagination
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const loadAuditLogs = async (currentPage: number, act?: string, start?: string, end?: string) => {
    setLoading(true)
    try {
      const data = await auditService.listLogs(
        currentPage,
        10,
        undefined, // userId
        act || undefined,
        start || undefined,
        end || undefined
      )
      setLogs(data.items)
      setTotalPages(data.pages)
    } catch (error) {
      console.error('Failed to load audit logs:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'AUDIT') {
      loadAuditLogs(page, actionFilter, startDate, endDate)
    }
  }, [activeTab, page, actionFilter, startDate, endDate])

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem('ads_polling_interval', pollingInterval)
    localStorage.setItem('ads_table_density', density)
    toast.success('UI Configurations saved successfully!')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">System Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure layout options and review audit trails.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-6">
        <button
          onClick={() => setActiveTab('GENERAL')}
          className={`pb-4 text-sm font-bold border-b-2 transition-colors duration-150 ${
            activeTab === 'GENERAL'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          General & UI Config
        </button>
        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`pb-4 text-sm font-bold border-b-2 transition-colors duration-150 ${
            activeTab === 'AUDIT'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          Security Audit Logs
        </button>
      </div>

      {/* General Settings Tab content */}
      {activeTab === 'GENERAL' && (
        <form onSubmit={handleSavePreferences} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm max-w-xl space-y-6">
          <div className="flex items-center gap-2 border-b border-gray-50 pb-4">
            <SettingsIcon className="h-5 w-5 text-primary-500" />
            <h3 className="text-lg font-bold text-gray-900">Layout & Polling Config</h3>
          </div>

          <div className="space-y-4">
            {/* Admin Email details read-only */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Account Identity</label>
              <input
                type="text"
                disabled
                value={user?.email || 'admin@ads.com'}
                className="block w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500 cursor-not-allowed font-semibold"
              />
            </div>

            {/* Polling Interval selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Alert Polling Frequency</label>
              <select
                value={pollingInterval}
                onChange={(e) => setPollingInterval(e.target.value)}
                className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 bg-white"
              >
                <option value="15">High Speed (15 seconds)</option>
                <option value="30">Standard Balance (30 seconds)</option>
                <option value="60">Conservative Power (60 seconds)</option>
              </select>
              <p className="mt-1 text-xs text-gray-400 leading-normal">
                Configures how frequently client layout checks pull notification database tables.
              </p>
            </div>

            {/* Density Layout selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Table Roster Spacing Density</label>
              <select
                value={density}
                onChange={(e) => setDensity(e.target.value)}
                className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 bg-white"
              >
                <option value="compact">Compact Roster Rows</option>
                <option value="comfortable">Comfortable Rounded Rows</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-6 rounded-xl shadow transition duration-150 text-sm"
            >
              Save Configurations
            </button>
          </div>
        </form>
      )}

      {/* Security Audit logs tab content */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-3xl">
              {/* Action query */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Filter className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={actionFilter}
                  onChange={(e) => {
                    setActionFilter(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Filter Action (e.g. login)..."
                  className="block w-full rounded-xl border border-gray-200 pl-9 pr-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                />
              </div>

              {/* Date Start */}
              <div>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value)
                    setPage(1)
                  }}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
                />
              </div>

              {/* Date End */}
              <div>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value)
                    setPage(1)
                  }}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
                />
              </div>
            </div>

            <button
              onClick={() => loadAuditLogs(page, actionFilter, startDate, endDate)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-700 font-semibold rounded-xl text-sm hover:bg-gray-100 transition duration-150 disabled:opacity-50 self-start lg:self-center"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>

          {/* Table display */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary-500" />
              <div>
                <h3 className="text-lg font-bold text-gray-900">Audit Trail Registers</h3>
                <p className="text-xs text-gray-400">System operations log detailing administrative events.</p>
              </div>
            </div>

            {loading && logs.length === 0 ? (
              <div className="flex h-60 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/70">
                      <tr>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Timestamp</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">User ID</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Action Type</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">IP Address</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Details / Description</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {logs.length > 0 ? (
                        logs.map((log) => (
                          <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-semibold">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                {new Date(log.created_at).toLocaleString()}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">
                              {log.user_id ? `User #${log.user_id}` : 'System'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-primary-50 text-primary-700">
                                {log.action}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                              {log.ip_address || '127.0.0.1'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 font-medium max-w-sm truncate">
                              <div className="flex items-center gap-1.5">
                                <Terminal className="h-4 w-4 text-gray-400 shrink-0" />
                                <span>{log.details || 'N/A'}</span>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-12 text-gray-500 text-sm font-medium">
                            No security audit logs recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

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
            )}
          </div>
        </div>
      )}
    </div>
  )
}
