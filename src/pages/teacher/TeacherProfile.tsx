import { useAuth } from '../../hooks/useAuth'
import type { TeacherMe } from '../../types/auth'
import {
  Mail,
  Building,
  Briefcase,
  BookOpen,
  Award,
} from 'lucide-react'

export default function TeacherProfile() {
  const { user } = useAuth()
  const teacherProfile = user?.profileDetails as TeacherMe | undefined

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Your Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage and review your professional record.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center text-center gap-4">
          <div className="h-24 w-24 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 text-3xl font-black">
            {teacherProfile?.name?.charAt(0) || 'T'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{teacherProfile?.name || 'Teacher'}</h3>
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-50 text-primary-700 mt-1">
              Faculty Staff
            </span>
          </div>
        </div>

        {/* Details Card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-4">
            <Award className="h-5 w-5 text-primary-500" />
            Employment Records
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex gap-3">
              <Mail className="h-5 w-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Email Address</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{user?.email}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Briefcase className="h-5 w-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Employee ID</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{teacherProfile?.employee_id || 'N/A'}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Building className="h-5 w-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Department</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{teacherProfile?.department || 'General'}</p>
              </div>
            </div>
          </div>

          {/* Assigned Subjects */}
          {teacherProfile?.assigned_subjects && teacherProfile.assigned_subjects.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-gray-150">
              <h4 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <BookOpen className="h-4.5 w-4.5 text-primary-500" />
                Assigned Courses
              </h4>
              <div className="flex flex-wrap gap-2">
                {teacherProfile.assigned_subjects.map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-1 bg-gray-50 border border-gray-150 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-bold"
                  >
                    <span className="text-primary-600 font-extrabold">{sub.code}:</span> {sub.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
