import { Routes as AppRoutes, Route } from 'react-router'

import { ProtectedRoute } from '@/shared/components/auth/protected-route'
import { PublicRoute } from '@/shared/components/auth/public-route'
import Layout from '@/shared/components/layout'

import { authRoutes } from '@/features/auth/auth.routes'
import { postsRoutes } from '@/features/posts/posts.routes'
import { vehiclesRoutes } from '@/features/vehicles/vehicles.routes'

import HomePage from './pages/home'
import NotFound from './pages/not-found'
import RouteErrorPage from './pages/route-error'

export default function Routes() {
  return (
    <AppRoutes>
      <Route errorElement={<RouteErrorPage />}>
        <Route element={<PublicRoute />}>{authRoutes}</Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            {postsRoutes}
            {vehiclesRoutes}
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </AppRoutes>
  )
}
