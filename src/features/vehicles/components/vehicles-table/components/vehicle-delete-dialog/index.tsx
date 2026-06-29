import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui'
import { useDeleteVehicle } from '../../../../hooks/use-delete-vehicle'
import { Vehicle } from '../../../../vehicle.types'

type VehicleDeleteDialogProps = {
  vehicle: Vehicle | null
  onClose: () => void
}

export function VehicleDeleteDialog({
  vehicle,
  onClose,
}: VehicleDeleteDialogProps) {
  const { mutate: deleteVehicle, isPending } = useDeleteVehicle()

  if (!vehicle) return null
  const { id } = vehicle

  function handleConfirm() {
    deleteVehicle(id, { onSuccess: onClose, onError: onClose })
  }

  return (
    <AlertDialog
      open={!!vehicle}
      onOpenChange={() => {
        onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o veículo{' '}
            <strong>{vehicle.chassi}</strong>? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={isPending}
            onClick={handleConfirm}
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
