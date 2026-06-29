import { useQuery } from '@tanstack/react-query'
import { fetchBrands } from '@/shared/services/vehicle-catalog.service'
import { sharedKeys } from '@/shared/shared.keys'

export function useBrands() {
  return useQuery({
    queryKey: sharedKeys.vehicle.brands(),
    queryFn: fetchBrands,
    staleTime: Infinity,
  })
}
