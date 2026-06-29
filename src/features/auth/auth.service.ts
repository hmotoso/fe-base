import { api } from '@/shared/libs/axios'
import { AuthUser, LoginDTO } from './auth.types'

export async function loginService(dto: LoginDTO): Promise<{ user: AuthUser }> {
  const response = await api.post<{ user: AuthUser }>('/auth/login', dto)
  return response.data
}

export async function logoutService(): Promise<void> {
  await api.post('/auth/logout')
}

export async function refreshService(): Promise<void> {
  await api.post('/auth/refresh')
}

export async function fetchMe(): Promise<AuthUser> {
  const response = await api.get<AuthUser>('/auth/me')
  return response.data
}
