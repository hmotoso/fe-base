import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { deleteVehicle } from '../vehicle.service'
import { vehicleKeys } from '../vehicle.keys'

export function useDeleteVehicle() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: deleteVehicle,
    onSuccess: () => {
      toast.success('Veículo excluído com sucesso')
      void queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() })
    },
  })
}
