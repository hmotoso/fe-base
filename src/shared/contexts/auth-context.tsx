import { useCallback, useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { setUnauthorizedHandler } from '@/shared/libs/axios'
import { authKeys } from '@/features/auth/auth.keys'
import {
  fetchMe,
  loginService,
  logoutService,
} from '@/features/auth/auth.service'
import { LoginDTO } from '@/features/auth/auth.types'
import { AuthContext } from './auth-context-instance'

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: user = null, isLoading } = useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchMe,
    retry: (failureCount, error) => {
      // 401 = not authorized, no need to retry
      if (axios.isAxiosError(error) && error.response?.status === 401)
        return false
      // Network errors or server errors can be retried a few times
      return failureCount < 2
    },
    staleTime: Infinity,
  })

  const logout = useCallback(async () => {
    try {
      await logoutService()
    } finally {
      queryClient.setQueryData(authKeys.me(), null)
      await navigate('/login')
    }
  }, [navigate, queryClient])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.setQueryData(authKeys.me(), null)
      navigate('/login')
    })
    return () => {
      setUnauthorizedHandler(() => {})
    }
  }, [navigate, queryClient])

  const login = useCallback(
    async (credentials: LoginDTO) => {
      const { user } = await loginService(credentials)
      queryClient.setQueryData(authKeys.me(), user)
      navigate('/')
    },
    [navigate, queryClient],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
