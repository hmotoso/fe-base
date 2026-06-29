import { useQuery } from '@tanstack/react-query'
import { fetchVehicleModels } from '@/shared/services/vehicle-catalog.service'
import { sharedKeys } from '@/shared/shared.keys'

export function useVehicleModels(gamaId?: string) {
  return useQuery({
    queryKey: sharedKeys.vehicle.vehicleModels(gamaId),
    queryFn: async () => await fetchVehicleModels(gamaId),
    staleTime: Infinity,
  })
}
