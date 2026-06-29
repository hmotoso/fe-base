import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createVehicle } from '../vehicle.service'
import { vehicleKeys } from '../vehicle.keys'
import { CreateVehicleDTO } from '../vehicle.types'

export function useCreateVehicle() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, CreateVehicleDTO>({
    mutationFn: createVehicle,
    onSuccess: () => {
      toast.success('Veículo criado com sucesso')
      void queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() })
    },
  })
}
