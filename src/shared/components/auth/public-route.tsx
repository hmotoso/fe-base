import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/shared/hooks/use-auth'
import { FullPageSpinner } from '@/shared/components/ui/spinner'

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <FullPageSpinner />

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
