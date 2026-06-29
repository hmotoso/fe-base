import { useQuery } from '@tanstack/react-query'
import { fetchVehicleHistory } from '../vehicle.service'
import { vehicleKeys } from '../vehicle.keys'
import { GetVehicleHistoryParams } from '../vehicle.types'

export function useVehicleHistory(params: GetVehicleHistoryParams) {
  return useQuery({
    queryKey: vehicleKeys.history(params),
    queryFn: async () => await fetchVehicleHistory(params),
    enabled: !!params.vehicleId,
  })
}
