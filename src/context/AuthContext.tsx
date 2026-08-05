import { createContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../services/api'
import { decodeToken } from '../utils/jwt'
import type { AuthContextType, AuthUser, StudentMe, TeacherMe } from '../types/auth'

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const navigate = useNavigate()

  const fetchProfileDetails = async (role: string): Promise<StudentMe | TeacherMe | null> => {
    try {
      if (role === 'STUDENT') {
        const response = await api.get('/students/me')
        return response.data.data
      } else if (role === 'TEACHER') {
        const response = await api.get('/teachers/me')
        return response.data.data
      }
      return null
    } catch (error) {
      console.error('Failed to fetch profile details:', error)
      return null
    }
  }

  // Load user from token on mount
  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('access_token')
      if (token) {
        const decoded = decodeToken(token)
        if (decoded) {
          const email = decoded.sub
          const role = decoded.role
          
          // Initial optimistic user state
          setUser({ email, role, profileDetails: null })
          setIsAuthenticated(true)

          // Fetch full profile details
          const profileDetails = await fetchProfileDetails(role)
          setUser({ email, role, profileDetails })
        } else {
          // Token is invalid/corrupt
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
        }
      }
      setIsLoading(false)
    }
    loadUser()
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await api.post('/auth/login', { email, password })
      const { access_token, refresh_token } = response.data.data

      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)

      const decoded = decodeToken(access_token)
      if (!decoded) {
        throw new Error('Could not decode access token')
      }

      const { sub: userEmail, role } = decoded
      const profileDetails = await fetchProfileDetails(role)

      setUser({ email: userEmail, role, profileDetails })
      setIsAuthenticated(true)
      toast.success('Logged in successfully!')

      // Role-based automatic redirect
      if (role === 'ADMIN') {
        navigate('/admin/dashboard')
      } else if (role === 'TEACHER') {
        navigate('/teacher/dashboard')
      } else if (role === 'STUDENT') {
        navigate('/student/dashboard')
      }
    } catch (error: any) {
      const msg = error.response?.data?.detail || 'Invalid email or password'
      toast.error(msg)
      throw error;
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      // Hit backend logout optionally to clear token session reference
      await api.post('/auth/logout')
    } catch (error) {
      console.warn('Backend logout failed or was unreachable', error)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      setUser(null)
      setIsAuthenticated(false)
      setIsLoading(false)
      toast.success('Logged out successfully.')
      navigate('/login')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
