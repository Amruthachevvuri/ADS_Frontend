import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as zod from 'zod'
import { classService } from '../../services/class'
import { departmentService } from '../../services/department'
import type { ClassModel } from '../../types/class'
import type { Department } from '../../types/department'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  X,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Validation Schemas
const classSchema = zod.object({
  class_name: zod
    .string()
    .min(2, 'Class name must be at least 2 characters long')
    .max(100, 'Class name must not exceed 100 characters'),
  section: zod
    .string()
    .min(1, 'Section is required')
    .max(50, 'Section name must not exceed 50 characters'),
  year: zod.coerce
    .number()
    .min(1, 'Year must be between 1 and 4')
    .max(4, 'Year must be between 1 and 4'),
  semester: zod.coerce
    .number()
    .min(1, 'Semester must be between 1 and 8')
    .max(8, 'Semester must be between 1 and 8'),
  department_id: zod.coerce.number().min(1, 'Please select a department'),
  academic_year: zod.string().max(50).optional().or(zod.literal('')),
  is_active: zod.boolean().default(true),
})

export default function Classes() {
  const [classes, setClasses] = useState<ClassModel[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [deptMap, setDeptMap] = useState<Map<number, string>>(new Map())
  const [loading, setLoading] = useState(true)

  // Filters & Pagination
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState<number | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingClass, setEditingClass] = useState<ClassModel | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(classSchema),
    defaultValues: {
      class_name: '',
      section: '',
      year: 1,
      semester: 1,
      department_id: 0,
      academic_year: '',
      is_active: true,
    },
  })

  // Load departments
  const loadDepartmentsList = async () => {
    try {
      const data = await departmentService.listDepartments(1, 100)
      setDepartments(data.items)
      const mapping = new Map<number, string>()
      data.items.forEach((d) => mapping.set(d.id, d.name))
      setDeptMap(mapping)
    } catch (error) {
      console.error('Failed to load departments list:', error)
    }
  }

  // Load paginated classes list
  const loadClasses = async (
    currentPage: number,
    searchQuery: string,
    deptId?: number
  ) => {
    try {
      setLoading(true)
      const data = await classService.listClasses(currentPage, 10, searchQuery, deptId)
      setClasses(data.items)
      setTotalPages(data.pages)
      setTotalItems(data.total)
    } catch (error) {
      console.error('Failed to load classes records:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDepartmentsList()
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadClasses(page, search, deptFilter)
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [page, search, deptFilter])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const handleDeptFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value ? Number(e.target.value) : undefined
    setDeptFilter(val)
    setPage(1)
  }

  const handleAddSubmit = async (values: any) => {
    setSubmitting(true)
    try {
      await classService.createClass({
        class_name: values.class_name,
        section: values.section,
        year: values.year,
        semester: values.semester,
        department_id: values.department_id,
        academic_year: values.academic_year || undefined,
        is_active: values.is_active,
      })
      toast.success('Class cohort created successfully!')
      setIsAddOpen(false)
      reset()
      loadClasses(page, search, deptFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to create class cohort'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditClick = (cls: ClassModel) => {
    setEditingClass(cls)
    setValue('class_name', cls.class_name)
    setValue('section', cls.section)
    setValue('year', cls.year)
    setValue('semester', cls.semester)
    setValue('department_id', cls.department_id)
    setValue('academic_year', cls.academic_year || '')
    setValue('is_active', cls.is_active)
  }

  const handleEditSubmit = async (values: any) => {
    if (!editingClass) return
    setSubmitting(true)
    try {
      await classService.updateClass(editingClass.id, {
        class_name: values.class_name,
        section: values.section,
        year: values.year,
        semester: values.semester,
        department_id: values.department_id,
        academic_year: values.academic_year || undefined,
        is_active: values.is_active,
      })
      toast.success('Class cohort updated successfully!')
      setEditingClass(null)
      reset()
      loadClasses(page, search, deptFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to update class cohort'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = async (id: number) => {
    if (confirm('Are you sure you want to delete this class? All linked student profiles will be affected.')) {
      try {
        await classService.deleteClass(id)
        toast.success('Class deleted successfully!')
        loadClasses(page, search, deptFilter)
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Failed to delete class'
        toast.error(msg)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Classes</h1>
          <p className="text-sm text-gray-500 mt-1">Manage classrooms, semesters, and sections.</p>
        </div>
        <button
          onClick={() => {
            reset()
            setIsAddOpen(true)
          }}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow transition duration-150 text-sm self-start sm:self-center"
        >
          <Plus className="h-5 w-5" />
          Add Class
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-2xl">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search className="h-5 w-5" />
            </span>
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by class name or section..."
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Department Filter */}
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Filter className="h-5 w-5" />
            </span>
            <select
              value={deptFilter || ''}
              onChange={handleDeptFilterChange}
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none bg-white"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-sm font-semibold text-gray-500 self-end md:self-center">
          Total: {totalItems}
        </div>
      </div>

      {/* Classes Table */}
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
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Class Name</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Year/Sem</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Academic Year</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {classes.length > 0 ? (
                    classes.map((cls) => (
                      <tr key={cls.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">#{cls.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 flex items-center gap-2">
                          <GraduationCap className="h-5 w-5 text-primary-500 bg-primary-50 p-0.5 rounded" />
                          <div>
                            <p className="font-extrabold text-gray-900">{cls.class_name}</p>
                            <p className="text-xs text-gray-400 font-semibold">Section {cls.section}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                          {deptMap.get(cls.department_id) || `ID #${cls.department_id}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">
                          Year {cls.year} / Sem {cls.semester}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">
                          {cls.academic_year || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {cls.is_active ? (
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700">Active</span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700">Inactive</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button
                            onClick={() => handleEditClick(cls)}
                            className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(cls.id)}
                            className="inline-flex p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-gray-500 text-sm font-medium">
                        No class records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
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

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Add New Class</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleAddSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Class Name</label>
                <input
                  type="text"
                  placeholder="e.g. Class 2026 CS"
                  {...register('class_name')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.class_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.class_name && <p className="mt-1 text-xs text-red-500">{errors.class_name.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Section</label>
                  <input
                    type="text"
                    placeholder="e.g. A"
                    {...register('section')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.section ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {errors.section && <p className="mt-1 text-xs text-red-500">{errors.section.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    placeholder="e.g. 2023-2024"
                    {...register('academic_year')}
                    className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Year</label>
                  <select
                    {...register('year')}
                    className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  >
                    <option value={1}>Year 1</option>
                    <option value={2}>Year 2</option>
                    <option value={3}>Year 3</option>
                    <option value={4}>Year 4</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
                  <select
                    {...register('semester')}
                    className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                <select
                  {...register('department_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white ${
                    errors.department_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Choose a department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.department_id && (
                  <p className="mt-1 text-xs text-red-500">{errors.department_id.message}</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_active"
                  {...register('is_active')}
                  className="rounded text-primary-600 focus:ring-primary-500 h-4 w-4"
                />
                <label htmlFor="is_active" className="text-sm font-semibold text-gray-700">
                  Mark this classroom as Active
                </label>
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

      {/* Edit Modal */}
      {editingClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Edit Class Details</h3>
              <button onClick={() => setEditingClass(null)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleEditSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Class Name</label>
                <input
                  type="text"
                  placeholder="e.g. Class 2026 CS"
                  {...register('class_name')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.class_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.class_name && <p className="mt-1 text-xs text-red-500">{errors.class_name.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Section</label>
                  <input
                    type="text"
                    placeholder="e.g. A"
                    {...register('section')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      errors.section ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {errors.section && <p className="mt-1 text-xs text-red-500">{errors.section.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    placeholder="e.g. 2023-2024"
                    {...register('academic_year')}
                    className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Year</label>
                  <select
                    {...register('year')}
                    className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  >
                    <option value={1}>Year 1</option>
                    <option value={2}>Year 2</option>
                    <option value={3}>Year 3</option>
                    <option value={4}>Year 4</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
                  <select
                    {...register('semester')}
                    className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                <select
                  {...register('department_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white ${
                    errors.department_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Choose a department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.department_id && (
                  <p className="mt-1 text-xs text-red-500">{errors.department_id.message}</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  {...register('is_active')}
                  className="rounded text-primary-600 focus:ring-primary-500 h-4 w-4"
                />
                <label htmlFor="edit_is_active" className="text-sm font-semibold text-gray-700">
                  Mark this classroom as Active
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingClass(null)}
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
