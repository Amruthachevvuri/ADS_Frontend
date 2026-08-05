import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as zod from 'zod'
import { subjectService } from '../../services/subject'
import { departmentService } from '../../services/department'
import { classService } from '../../services/class'
import api from '../../services/api'
import type { Subject } from '../../types/subject'
import type { Department } from '../../types/department'
import type { ClassModel } from '../../types/class'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  X,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Validation Schemas
const subjectSchema = zod.object({
  name: zod
    .string()
    .min(2, 'Subject name must be at least 2 characters long')
    .max(100, 'Subject name must not exceed 100 characters'),
  code: zod
    .string()
    .min(2, 'Code must be at least 2 characters long')
    .max(50, 'Code must not exceed 50 characters')
    .transform((val) => val.toUpperCase()),
  department_id: zod.coerce.number().min(1, 'Please select a department'),
  class_id: zod.coerce.number().min(1, 'Please select a class'),
  teacher_id: zod.coerce.number().optional().nullable(),
})


interface TeacherItem {
  id: number
  name: string
  employee_id: string
}

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [classes, setClasses] = useState<ClassModel[]>([])
  const [teachers, setTeachers] = useState<TeacherItem[]>([])

  // Name Mappings
  const [deptMap, setDeptMap] = useState<Map<number, string>>(new Map())
  const [classMap, setClassMap] = useState<Map<number, string>>(new Map())
  const [teacherMap, setTeacherMap] = useState<Map<number, string>>(new Map())

  const [loading, setLoading] = useState(true)

  // Filters & Pagination
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState<number | undefined>(undefined)
  const [classFilter, setClassFilter] = useState<number | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: '',
      code: '',
      department_id: 0,
      class_id: 0,
      teacher_id: 0,
    },
  })

  // Load auxiliary lists on mount
  const loadAuxData = async () => {
    try {
      // Departments
      const deptData = await departmentService.listDepartments(1, 100)
      setDepartments(deptData.items)
      const dMapping = new Map<number, string>()
      deptData.items.forEach((d) => dMapping.set(d.id, d.name))
      setDeptMap(dMapping)

      // Classes
      const classData = await classService.listClasses(1, 100)
      setClasses(classData.items)
      const cMapping = new Map<number, string>()
      classData.items.forEach((c) => cMapping.set(c.id, `${c.class_name} (${c.section})`))
      setClassMap(cMapping)

      // Teachers
      const teachersRes = await api.get('/teachers?limit=100')
      const teacherItems = (teachersRes.data.data.items || []).map((t: any) => ({
        id: t.id,
        name: t.name || `${t.first_name} ${t.last_name}`.trim(),
        employee_id: t.employee_id,
      }))
      setTeachers(teacherItems)
      const tMapping = new Map<number, string>()
      teacherItems.forEach((t: any) => tMapping.set(t.id, t.name))
      setTeacherMap(tMapping)
    } catch (error) {
      console.error('Failed to load auxiliary forms data:', error)
    }
  }

  // Load subjects
  const loadSubjectsList = async (
    currentPage: number,
    searchQuery: string,
    deptId?: number,
    clsId?: number
  ) => {
    try {
      setLoading(true)
      const data = await subjectService.listSubjects(currentPage, 10, searchQuery, deptId, clsId)
      setSubjects(data.items)
      setTotalPages(data.pages)
      setTotalItems(data.total)
    } catch (error) {
      console.error('Failed to load subjects records:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAuxData()
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadSubjectsList(page, search, deptFilter, classFilter)
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [page, search, deptFilter, classFilter])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const handleDeptFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDeptFilter(e.target.value ? Number(e.target.value) : undefined)
    setPage(1)
  }

  const handleClassFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setClassFilter(e.target.value ? Number(e.target.value) : undefined)
    setPage(1)
  }

  const handleAddSubmit = async (values: any) => {
    setSubmitting(true)
    try {
      await subjectService.createSubject({
        name: values.name,
        code: values.code,
        department_id: values.department_id,
        class_id: values.class_id,
        teacher_id: values.teacher_id ? Number(values.teacher_id) : null,
      })
      toast.success('Subject course created successfully!')
      setIsAddOpen(false)
      reset()
      loadSubjectsList(page, search, deptFilter, classFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to create subject course'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditClick = (sub: Subject) => {
    setEditingSubject(sub)
    setValue('name', sub.name)
    setValue('code', sub.code)
    setValue('department_id', sub.department_id)
    setValue('class_id', sub.class_id)
    setValue('teacher_id', sub.teacher_id || 0)
  }

  const handleEditSubmit = async (values: any) => {
    if (!editingSubject) return
    setSubmitting(true)
    try {
      await subjectService.updateSubject(editingSubject.id, {
        name: values.name,
        code: values.code,
        department_id: values.department_id,
        class_id: values.class_id,
        teacher_id: values.teacher_id ? Number(values.teacher_id) : null,
      })
      toast.success('Subject course updated successfully!')
      setEditingSubject(null)
      reset()
      loadSubjectsList(page, search, deptFilter, classFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to update subject course'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = async (id: number) => {
    if (confirm('Are you sure you want to delete this subject course? This action cannot be undone.')) {
      try {
        await subjectService.deleteSubject(id)
        toast.success('Subject deleted successfully!')
        loadSubjectsList(page, search, deptFilter, classFilter)
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Failed to delete subject'
        toast.error(msg)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Subjects</h1>
          <p className="text-sm text-gray-500 mt-1">Manage academic course subjects and teachers.</p>
        </div>
        <button
          onClick={() => {
            reset()
            setIsAddOpen(true)
          }}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow transition duration-150 text-sm self-start sm:self-center"
        >
          <Plus className="h-5 w-5" />
          Add Subject
        </button>
      </div>

      {/* Control Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-4xl">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search className="h-5 w-5" />
            </span>
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by subject name or code..."
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Department Filter */}
          <div className="relative w-full sm:w-60">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Filter className="h-4 w-4" />
            </span>
            <select
              value={deptFilter || ''}
              onChange={handleDeptFilterChange}
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 bg-white"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Class Filter */}
          <div className="relative w-full sm:w-60">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Filter className="h-4 w-4" />
            </span>
            <select
              value={classFilter || ''}
              onChange={handleClassFilterChange}
              className="block w-full rounded-xl border border-gray-200 pl-10 pr-3 py-2 text-sm text-gray-900 bg-white"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.class_name} ({c.section})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-sm font-semibold text-gray-500 self-end lg:self-center">
          Total: {totalItems}
        </div>
      </div>

      {/* Subjects Table */}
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
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Code</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject Name</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Class Cohort</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Assigned Teacher</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {subjects.length > 0 ? (
                    subjects.map((sub) => (
                      <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">#{sub.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-primary-600 uppercase">{sub.code}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-gray-400" />
                          {sub.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                          {deptMap.get(sub.department_id) || `ID #${sub.department_id}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-semibold">
                          {classMap.get(sub.class_id) || `ID #${sub.class_id}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">
                          {sub.teacher_id ? (
                            <span className="text-gray-950 bg-gray-100 px-2.5 py-1 rounded-full text-xs font-bold">
                              {teacherMap.get(sub.teacher_id)}
                            </span>
                          ) : (
                            <span className="text-red-500 bg-red-50 px-2.5 py-1 rounded-full text-xs font-semibold">Unassigned</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button
                            onClick={() => handleEditClick(sub)}
                            className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(sub.id)}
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
                        No subject courses found.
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

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Add New Subject</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleAddSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Subject Code</label>
                <input
                  type="text"
                  placeholder="e.g. CS302"
                  {...register('code')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.code ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Database Systems"
                  {...register('name')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                <select
                  {...register('department_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.department_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select department...</option>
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

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Class Cohort</label>
                <select
                  {...register('class_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.class_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select class cohort...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name} ({c.section})
                    </option>
                  ))}
                </select>
                {errors.class_id && <p className="mt-1 text-xs text-red-500">{errors.class_id.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Assigned Teacher</label>
                <select
                  {...register('teacher_id')}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value={0}>Unassigned</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.employee_id})
                    </option>
                  ))}
                </select>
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
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Edit Subject Details</h3>
              <button onClick={() => setEditingSubject(null)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleEditSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Subject Code</label>
                <input
                  type="text"
                  placeholder="e.g. CS302"
                  {...register('code')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.code ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Database Systems"
                  {...register('name')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                <select
                  {...register('department_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.department_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select department...</option>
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

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Class Cohort</label>
                <select
                  {...register('class_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.class_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select class cohort...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name} ({c.section})
                    </option>
                  ))}
                </select>
                {errors.class_id && <p className="mt-1 text-xs text-red-500">{errors.class_id.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Assigned Teacher</label>
                <select
                  {...register('teacher_id')}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value={0}>Unassigned</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.employee_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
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
