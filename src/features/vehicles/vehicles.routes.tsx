import { Route } from 'react-router'
import {
  VehiclesListPage,
  VehiclesCreatePage,
  VehiclesEditPage,
  VehiclesHistoryPage,
} from './pages'

export const vehiclesRoutes = (
  <>
    <Route path="/vehicles" element={<VehiclesListPage />} />
    <Route path="/vehicles/create" element={<VehiclesCreatePage />} />
    <Route path="/vehicles/:id" element={<VehiclesEditPage />} />
    <Route path="/vehicles/:id/history" element={<VehiclesHistoryPage />} />
  </>
)
