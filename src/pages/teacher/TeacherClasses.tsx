import { useEffect, useState } from 'react'
import { classService } from '../../services/class'
import { departmentService } from '../../services/department'
import { useAuth } from '../../hooks/useAuth'
import type { ClassModel } from '../../types/class'
import type { TeacherMe } from '../../types/auth'
import {
  GraduationCap,
  Loader2,
  Building,
  Layers,
} from 'lucide-react'

export default function TeacherClasses() {
  const { user } = useAuth()
  const teacherProfile = user?.profileDetails as TeacherMe | undefined

  const [classes, setClasses] = useState<ClassModel[]>([])
  const [loading, setLoading] = useState(true)
  const [deptMap, setDeptMap] = useState<Map<number, string>>(new Map())

  useEffect(() => {
    async function loadTeacherClasses() {
      try {
        setLoading(true)
        
        // Fetch departments for displaying name
        const depts = await departmentService.listDepartments(1, 100)
        const dMap = new Map<number, string>()
        depts.items.forEach((d) => dMap.set(d.id, d.name))
        setDeptMap(dMap)

        const data = await classService.listClasses(1, 100)
        
        // Filter classes that belong to the teacher's department code
        if (teacherProfile?.department) {
          const filtered = data.items.filter((c) => {
            const deptName = dMap.get(c.department_id) || ''
            return deptName.toLowerCase() === teacherProfile.department?.toLowerCase()
          })
          setClasses(filtered.length > 0 ? filtered : data.items)
        } else {
          setClasses(data.items)
        }
      } catch (error) {
        console.error('Failed to load classes:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTeacherClasses()
  }, [teacherProfile])

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Assigned Cohorts</h1>
        <p className="text-sm text-gray-500 mt-1">Review the list of classroom sections assigned to your department.</p>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="p-3 bg-primary-50 text-primary-600 rounded-2xl w-fit">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {cls.class_name}
                  </h3>
                  <p className="text-xs text-gray-400 font-semibold uppercase mt-0.5">
                    Section: {cls.section || 'A'}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-50 pt-4 grid grid-cols-2 gap-2 text-xs font-semibold text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Building className="h-4 w-4 text-gray-400" />
                  <span>{deptMap.get(cls.department_id) || 'General'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-gray-400" />
                  <span>Sem: {cls.semester || 1}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
