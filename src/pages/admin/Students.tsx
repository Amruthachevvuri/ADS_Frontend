import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as zod from 'zod'
import { studentService } from '../../services/student'
import { departmentService } from '../../services/department'
import { classService } from '../../services/class'
import type { Student } from '../../types/student'
import type { Department } from '../../types/department'
import type { ClassModel } from '../../types/class'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  X,
  Users,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Validation Schemas
const addStudentSchema = zod.object({
  email: zod.string().email('Please enter a valid email address'),
  password: zod.string().min(6, 'Password must be at least 6 characters long'),
  roll_number: zod
    .string()
    .min(2, 'Roll number must be at least 2 characters long')
    .max(50, 'Roll number must not exceed 50 characters')
    .transform((val) => val.toUpperCase()),
  class_id: zod.coerce.number().min(1, 'Please select a class group'),
  department_id: zod.coerce.number().min(1, 'Please select a department'),
  first_name: zod
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name must not exceed 50 characters'),
  last_name: zod
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name must not exceed 50 characters'),
})

const editStudentSchema = zod.object({
  class_id: zod.coerce.number().min(1, 'Please select a class group'),
  department_id: zod.coerce.number().min(1, 'Please select a department'),
  first_name: zod
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name must not exceed 50 characters'),
  last_name: zod
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name must not exceed 50 characters'),
  is_active: zod.boolean().default(true),
})

export default function Students() {
  const [students, setStudents] = useState<Student[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [classes, setClasses] = useState<ClassModel[]>([])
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
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Setup forms
  const addForm = useForm({
    resolver: zodResolver(addStudentSchema),
    defaultValues: {
      email: '',
      password: '',
      roll_number: '',
      class_id: 0,
      department_id: 0,
      first_name: '',
      last_name: '',
    },
  })

  const editForm = useForm({
    resolver: zodResolver(editStudentSchema),
    defaultValues: {
      class_id: 0,
      department_id: 0,
      first_name: '',
      last_name: '',
      is_active: true,
    },
  })

  // Load departments and classes filters/dropdown list
  const loadFilterData = async () => {
    try {
      const deptData = await departmentService.listDepartments(1, 100)
      setDepartments(deptData.items)

      const classData = await classService.listClasses(1, 100)
      setClasses(classData.items)
    } catch (error) {
      console.error('Failed to load classes or departments lists:', error)
    }
  }

  // Load paginated students list
  const loadStudents = async (
    currentPage: number,
    searchQuery: string,
    deptId?: number,
    clsId?: number
  ) => {
    try {
      setLoading(true)
      const data = await studentService.listStudents(currentPage, 10, searchQuery, deptId, clsId)
      setStudents(data.items)
      setTotalPages(data.pages)
      setTotalItems(data.total)
    } catch (error) {
      console.error('Failed to load students record list:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFilterData()
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadStudents(page, search, deptFilter, classFilter)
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
      await studentService.createStudent(values)
      toast.success('Student enrolled successfully!')
      setIsAddOpen(false)
      addForm.reset()
      loadStudents(page, search, deptFilter, classFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to enroll student'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditClick = (student: Student) => {
    setEditingStudent(student)
    
    // Parse combined first and last names
    const nameParts = student.name.split(' ')
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || ''

    // Resolve department ID matching the name string
    const departmentId = departments.find((d) => d.name === student.department)?.id || 0

    // Resolve class ID matching the name and section
    const classId =
      classes.find(
        (c) =>
          c.class_name === student.class.class_name && c.section === student.class.section
      )?.id || 0

    editForm.setValue('first_name', firstName)
    editForm.setValue('last_name', lastName)
    editForm.setValue('department_id', departmentId)
    editForm.setValue('class_id', classId)
    editForm.setValue('is_active', true) // Default optimistic active status since not returned
  }

  const handleEditSubmit = async (values: any) => {
    if (!editingStudent) return
    setSubmitting(true)
    try {
      await studentService.updateStudent(editingStudent.id, values)
      toast.success('Student details updated successfully!')
      setEditingStudent(null)
      editForm.reset()
      loadStudents(page, search, deptFilter, classFilter)
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to update student profile'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = async (id: number) => {
    if (confirm('Are you sure you want to delete this student profile? This will remove all their attendance logs.')) {
      try {
        await studentService.deleteStudent(id)
        toast.success('Student profile deleted successfully!')
        loadStudents(page, search, deptFilter, classFilter)
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Failed to delete student profile'
        toast.error(msg)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Students</h1>
          <p className="text-sm text-gray-500 mt-1">Manage enrollments, roll numbers, and departments.</p>
        </div>
        <button
          onClick={() => {
            addForm.reset()
            setIsAddOpen(true)
          }}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow transition duration-150 text-sm self-start sm:self-center"
        >
          <Plus className="h-5 w-5" />
          Add Student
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
              placeholder="Search by student name or roll number..."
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

      {/* Students Table */}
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
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Roll Number</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Class Cohort</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {students.length > 0 ? (
                    students.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">#{student.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-primary-600 uppercase">
                          {student.roll_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-400" />
                          {student.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">{student.department || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">
                          {student.class?.class_name ? (
                            <div>
                              <p className="text-gray-900 font-bold">{student.class.class_name}</p>
                              <p className="text-xs text-gray-400 font-semibold">
                                Section {student.class.section} / Sem {student.class.semester}
                              </p>
                            </div>
                          ) : (
                            'N/A'
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button
                            onClick={() => handleEditClick(student)}
                            className="inline-flex p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(student.id)}
                            className="inline-flex p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-gray-500 text-sm font-medium">
                        No students enrolled.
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
              <h3 className="text-lg font-bold text-gray-900">Enroll New Student</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={addForm.handleSubmit(handleAddSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Alice"
                    {...addForm.register('first_name')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      addForm.formState.errors.first_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {addForm.formState.errors.first_name && (
                    <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.first_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Smith"
                    {...addForm.register('last_name')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      addForm.formState.errors.last_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {addForm.formState.errors.last_name && (
                    <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.last_name.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Roll Number</label>
                <input
                  type="text"
                  placeholder="e.g. R2026CS502"
                  {...addForm.register('roll_number')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    addForm.formState.errors.roll_number ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {addForm.formState.errors.roll_number && (
                  <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.roll_number.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  placeholder="e.g. student@university.edu"
                  {...addForm.register('email')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    addForm.formState.errors.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {addForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  {...addForm.register('password')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    addForm.formState.errors.password ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                />
                {addForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                <select
                  {...addForm.register('department_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    addForm.formState.errors.department_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {addForm.formState.errors.department_id && (
                  <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.department_id.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Class Cohort</label>
                <select
                  {...addForm.register('class_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    addForm.formState.errors.class_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select class group...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name} ({c.section}) - Sem {c.semester}
                    </option>
                  ))}
                </select>
                {addForm.formState.errors.class_id && (
                  <p className="mt-1 text-xs text-red-500">{addForm.formState.errors.class_id.message}</p>
                )}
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
                  Enroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-scale-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Edit Student Details</h3>
              <button onClick={() => setEditingStudent(null)} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Alice"
                    {...editForm.register('first_name')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      editForm.formState.errors.first_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {editForm.formState.errors.first_name && (
                    <p className="mt-1 text-xs text-red-500">{editForm.formState.errors.first_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Smith"
                    {...editForm.register('last_name')}
                    className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                      editForm.formState.errors.last_name ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                    }`}
                  />
                  {editForm.formState.errors.last_name && (
                    <p className="mt-1 text-xs text-red-500">{editForm.formState.errors.last_name.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Department</label>
                <select
                  {...editForm.register('department_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    editForm.formState.errors.department_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {editForm.formState.errors.department_id && (
                  <p className="mt-1 text-xs text-red-500">{editForm.formState.errors.department_id.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Class Cohort</label>
                <select
                  {...editForm.register('class_id')}
                  className={`block w-full rounded-xl border px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    editForm.formState.errors.class_id ? 'border-red-300 focus:ring-red-500' : 'border-gray-200'
                  }`}
                >
                  <option value={0}>Select class group...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name} ({c.section}) - Sem {c.semester}
                    </option>
                  ))}
                </select>
                {editForm.formState.errors.class_id && (
                  <p className="mt-1 text-xs text-red-500">{editForm.formState.errors.class_id.message}</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  {...editForm.register('is_active')}
                  className="rounded text-primary-600 focus:ring-primary-500 h-4 w-4"
                />
                <label htmlFor="edit_is_active" className="text-sm font-semibold text-gray-700">
                  Account Active Status
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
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
