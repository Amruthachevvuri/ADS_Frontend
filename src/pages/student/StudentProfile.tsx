import { useAuth } from '../../hooks/useAuth'
import type { StudentMe } from '../../types/auth'
import {
  Mail,
  Building,
  GraduationCap,
  Award,
  Layers,
} from 'lucide-react'

export default function StudentProfile() {
  const { user } = useAuth()
  const studentProfile = user?.profileDetails as StudentMe | undefined

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Your Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage and review your academic student record.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center text-center gap-4">
          <div className="h-24 w-24 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 text-3xl font-black">
            {studentProfile?.name?.charAt(0) || 'S'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{studentProfile?.name || 'Student'}</h3>
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-700 mt-1">
              Active Student
            </span>
          </div>
        </div>

        {/* Details Card */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-4">
            <Award className="h-5 w-5 text-primary-500" />
            Academic Records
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
              <GraduationCap className="h-5 w-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Roll Number</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{studentProfile?.roll_number || 'N/A'}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Building className="h-5 w-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Department</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{studentProfile?.department || 'General'}</p>
              </div>
            </div>

            {studentProfile?.class && (
              <>
                <div className="flex gap-3">
                  <Layers className="h-5 w-5 text-gray-400 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">Class Section</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      {studentProfile.class.class_name} ({studentProfile.class.section})
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Layers className="h-5 w-5 text-gray-400 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">Current Semester</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">
                      Semester {studentProfile.class.semester || 1} ({studentProfile.class.year || 2026})
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
