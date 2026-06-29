import { useQuery } from '@tanstack/react-query'
import { fetchVehicleById } from '../vehicle.service'
import { vehicleKeys } from '../vehicle.keys'

export function useVehicle(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: async () => await fetchVehicleById(id),
    enabled: options?.enabled ?? Boolean(id),
  })
}
