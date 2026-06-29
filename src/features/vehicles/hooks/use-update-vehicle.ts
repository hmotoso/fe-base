import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { updateVehicle } from '../vehicle.service'
import { vehicleKeys } from '../vehicle.keys'
import { UpdateVehicleDTO } from '../vehicle.types'

type UpdateVehicleVars = { id: string; data: UpdateVehicleDTO }

export function useUpdateVehicle() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, UpdateVehicleVars>({
    mutationFn: async ({ id, data }) => {
      await updateVehicle(id, data)
    },
    onSuccess: (_, { id }) => {
      toast.success('Veículo atualizado com sucesso')
      void queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: vehicleKeys.detail(id) })
    },
  })
}
