import { useQuery } from '@tanstack/react-query'
import { fetchVehicles } from '../vehicle.service'
import { vehicleKeys } from '../vehicle.keys'
import { GetVehiclesParams } from '../vehicle.types'

export function useVehicles(params: GetVehiclesParams) {
  return useQuery({
    queryKey: vehicleKeys.list(params),
    queryFn: async () => await fetchVehicles(params),
  })
}
