import { useQuery } from '@tanstack/react-query'
import { fetchGroupFamilies } from '@/shared/services/vehicle-catalog.service'
import { sharedKeys } from '@/shared/shared.keys'

export function useGroupFamilies() {
  return useQuery({
    queryKey: sharedKeys.vehicle.groupFamilies(),
    queryFn: fetchGroupFamilies,
    staleTime: Infinity,
  })
}
