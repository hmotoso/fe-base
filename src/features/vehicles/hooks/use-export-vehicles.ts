import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { exportVehicles } from '../vehicle.service'
import { ExportVehiclesParams } from '../vehicle.types'
import { downloadBlob } from '@/shared/utils/download-blob'

export function useExportVehicles(params: ExportVehiclesParams) {
  return useMutation({
    mutationFn: async () => await exportVehicles(params),
    onSuccess: (blob: Blob) => {
      downloadBlob(blob, `vehicles_${new Date().toISOString()}.xlsx`)
      toast.success('Exportação concluída com sucesso')
    },
    onError: () => {
      toast.error('Erro ao exportar veículos')
    },
  })
}
