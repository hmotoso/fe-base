import { createContext } from 'react'
import type { AuthUser, LoginDTO } from '@/features/auth/auth.types'

export type AuthContextType = {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginDTO) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)
