import { useQuery } from '@tanstack/react-query'
import { fetchFamilies } from '@/shared/services/vehicle-catalog.service'
import { sharedKeys } from '@/shared/shared.keys'

export function useFamilies(gamaId: string) {
  return useQuery({
    queryKey: sharedKeys.vehicle.families(gamaId),
    queryFn: async () => await fetchFamilies(gamaId),
    enabled: !!gamaId,
    staleTime: Infinity,
  })
}
