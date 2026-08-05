import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as zod from 'zod'
import { departmentService } from '../../services/department'
import type { Department } from '../../types/department'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  X,
  Building2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Validation Schemas
const departmentSchema = zod.object({
  name: zod
    .string()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name must not exceed 100 characters'),
  code: zod
    .string()
    .min(2, 'Code must be at least 2 characters long')
    .max(50, 'Code must not exceed 50 characters')
    .transform((val) => val.toUpperCase()),
})

type DepartmentFormValues = zod.infer<typeof departmentSchema>

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)

  // Search & Pagination State
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  // Modal State
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingDept, setEditingDept] = useState<Department | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // React Hook Form for Add/Edit
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: '',
      code: '',
    },
  })

  // Fetch departments function
  const loadDepartments = async (currentPage: number, searchQuery: string) => {
    try {
      setLoading(true)
      const data = await departmentService.listDepartments(currentPage, 10, searchQuery)
      setDepartments(data.items)
      setTotalPages(data.pages)
      setTotalItems(data.total)
    } catch (error) {
      console.error('Failed to load departments:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadDepartments(page, search)
    }, 300) // Debounce search calls

    return () => clearTimeout(delayDebounceFn)
  }, [page, search])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1) // Reset to first page on search
  }

  const handleAddSubmit = async (values: DepartmentFormValues) => {
    if (!values.code) {
      toast.error('Department code is required')
      return
    }
    setSubmitting(true)
    try {
      await departmentService.createDepartment({
        name: values.name,
        code: values.code,
      })
      toast.success('Department created successfully!')
      setIsAddOpen(false)
      reset()
      loadDepartments(page, search)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to create department'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditClick = (dept: Department) => {
    setEditingDept(dept)
    setValue('name', dept.name)
    setValue('code', dept.code)
  }

  const handleEditSubmit = async (values: DepartmentFormValues) => {
    if (!editingDept) return
    setSubmitting(true)
    try {
      await departmentService.updateDepartment(editingDept.id, values)
      toast.success('Department updated successfully!')
      setEditingDept(null)
      reset()
      loadDepartments(page, search)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to update department'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = async (id: number) => {
    if (confirm('Are you sure you want to delete this department? This action cannot be undone.')) {
      try {
        await departmentService.deleteDepartment(id)
        toast.success('Department deleted successfully!')
        loadDepartments(page, search)
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Failed to delete department. Ensure no classes are linked.'
        toast.error(msg)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Departments</h1>
          <p className="text-sm text-gray-500 mt-1">Manage core department records and codes.</p>
        </div>
        <button
          onClick={() => {
            reset()
            setIsAddOpen(true)
          }}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow transition duration-150 text-sm self-start sm:self-center"
        >
          <Plus className="h-5 w-5" />
          Add Department
        </button>
      </div>

      {/* Control Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="h-5 w-5" />
          </span>
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by department name or code..."
            className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div className="text-sm font-semibold text-gray-500">Total: {totalItems}</div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex h-60 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50/70">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Department Code</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Department Name</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {departments.length > 0 ? (
                    departments.map((dept) => (
                      <tr key={dept.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">#{dept.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-primary-600 uppercase">
                          {dept.code}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          {dept.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button
                            onClick={() => handleEditClick(dept)}
                            className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(dept.id)}
                            className="inline-flex p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-10 text-gray-500 text-sm font-medium">
                        No departments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="bg-gray-50/70 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <div className="text-sm font-semibold text-gray-500">
                  Page {page} of {totalPages}
                </div>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Department Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Add New Department</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleAddSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Code</label>
                <input
                  type="text"
                  placeholder="e.g. CSE"
                  {...register('code')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.code ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                />
                {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science and Engineering"
                  {...register('name')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition duration-150 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Department Modal */}
      {editingDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Edit Department</h3>
              <button onClick={() => setEditingDept(null)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleEditSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Code</label>
                <input
                  type="text"
                  placeholder="e.g. CSE"
                  {...register('code')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.code ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                />
                {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science and Engineering"
                  {...register('name')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingDept(null)}
                  className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition duration-150 flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
