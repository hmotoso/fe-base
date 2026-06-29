import { useQuery } from '@tanstack/react-query'
import { fetchGamas } from '@/shared/services/vehicle-catalog.service'
import { sharedKeys } from '@/shared/shared.keys'

export function useGamas() {
  return useQuery({
    queryKey: sharedKeys.vehicle.gamas(),
    queryFn: fetchGamas,
    staleTime: Infinity,
  })
}
