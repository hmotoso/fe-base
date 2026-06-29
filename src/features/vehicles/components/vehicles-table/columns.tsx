import { ColumnDef } from '@tanstack/react-table'
import { History, Pencil, Trash2 } from 'lucide-react'
import { StatusBadge, TableActionButton } from '@/shared/components/ui'
import { BuildColumnsProps, VehicleRow } from './types'

export function buildColumns({
  onUpdate,
  onDelete,
  onViewHistory,
}: BuildColumnsProps): Array<ColumnDef<VehicleRow>> {
  return [
    {
      accessorKey: 'chassi',
      header: 'Chassi',
      size: 200,
      cell: ({ row }) => <p className="font-medium">{row.original.chassi}</p>,
    },
    {
      accessorKey: 'model',
      header: 'Modelo',
      size: 150,
    },
    {
      accessorKey: 'brand',
      header: 'Marca',
      size: 150,
    },
    {
      accessorKey: 'gama',
      header: 'Gama',
      size: 150,
    },
    {
      accessorKey: 'registerType',
      header: 'Tipo',
      size: 110,
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.registerType === 0 ? 'Comum' : 'Esportivo'}
        </span>
      ),
    },
    {
      accessorKey: 'active',
      size: 80,
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <StatusBadge active={row.original.active} />
        </div>
      ),
    },
    {
      id: 'actions',
      size: 110,
      header: () => <div className="text-center">Ações</div>,
      cell: ({ row }) => {
        const { vehicle } = row.original
        const actions = [
          {
            icon: History,
            title: 'Ver histórico',
            onClick: () => {
              onViewHistory(vehicle.id)
            },
          },
          {
            icon: Pencil,
            title: 'Editar',
            onClick: () => {
              onUpdate(vehicle.id)
            },
          },
          {
            icon: Trash2,
            title: 'Excluir',
            onClick: () => {
              onDelete(vehicle)
            },
            variant: 'destructive' as const,
          },
        ]
        return (
          <div className="flex items-center justify-center gap-1">
            {actions.map((action) => (
              <TableActionButton key={action.title} {...action} />
            ))}
          </div>
        )
      },
    },
  ]
}
