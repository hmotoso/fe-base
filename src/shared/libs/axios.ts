import axios, { type AxiosError } from 'axios'
import { env } from './env'

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean
  }
}

let unauthorizedHandler: () => void = () => {}
let refreshPromise: Promise<unknown> | null = null

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler
}

export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config
    const isAuthCheck = config?.url?.includes('/auth/me') ?? false
    const isRefreshRequest = config?.url?.includes('/auth/refresh') ?? false

    if (
      error.response?.status !== 401 ||
      !config ||
      isAuthCheck ||
      isRefreshRequest ||
      config._retry
    ) {
      throw error
    }

    config._retry = true

    refreshPromise ??= api.post('/auth/refresh').finally(() => {
      refreshPromise = null
    })

    try {
      await refreshPromise
      return await api(config)
    } catch {
      unauthorizedHandler()
      throw error
    }
  },
)
