import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Loader2 } from 'lucide-react'
import type { UserRole } from '../../types/auth'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary-600 mx-auto" />
          <p className="text-gray-500 font-medium">Validating session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    // Redirect anonymous users to login page and save location to redirect back
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect authenticated users to unauthorized route if roles don't match
    return <Navigate to="/unauthorized" replace />
  }

  // Renders target child component routes
  return <Outlet />
}
