import { ColumnDef } from '@tanstack/react-table'
import { Badge, ValueDiffBadge } from '@/shared/components/ui'
import { VehicleHistoryRow } from './types'

export const columns: Array<ColumnDef<VehicleHistoryRow>> = [
  {
    accessorKey: 'occurredAt',
    header: 'Data',
    size: 130,
    cell: ({ row }) => {
      const value = row.original.occurredAt
      if (!value) return <span>—</span>
      return (
        <span className="text-sm">
          {new Date(value).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      )
    },
  },
  {
    accessorKey: 'eventType',
    header: 'Tipo de Evento',
    size: 140,
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className="border-zinc-200 bg-zinc-50 text-zinc-700"
      >
        {row.original.eventType}
      </Badge>
    ),
  },
  {
    accessorKey: 'description',
    header: 'Descrição',
    maxSize: 260,
    cell: ({ row }) => (
      <p className="truncate text-sm">{row.original.description}</p>
    ),
  },
  {
    id: 'values',
    header: 'Valores',
    maxSize: 200,
    cell: ({ row }) => (
      <ValueDiffBadge
        previousValue={row.original.previousValue}
        newValue={row.original.newValue}
      />
    ),
  },
  {
    accessorKey: 'userName',
    header: 'Usuário',
    maxSize: 150,
    cell: ({ row }) => (
      <p className="truncate text-sm" title={row.original.userName}>
        {row.original.userName}
      </p>
    ),
  },
]
