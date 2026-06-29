import { useMemo } from 'react'
import { Table } from '@/shared/components'
import { buildColumns } from './columns'
import { vehiclesToRows } from './adapters'
import { VehiclesTableProps } from './types'

export function VehiclesTable({
  items,
  isLoading,
  page,
  pageSize,
  totalPages,
  onUpdate,
  onDelete,
  onViewHistory,
  onPageSizeChange,
  onPrevPage,
  onNextPage,
}: VehiclesTableProps) {
  const columns = useMemo(
    () => buildColumns({ onUpdate, onDelete, onViewHistory }),
    [onUpdate, onDelete, onViewHistory],
  )

  return (
    <Table
      items={vehiclesToRows(items)}
      columns={columns}
      isLoading={isLoading}
      page={page}
      pageSize={pageSize}
      totalPages={totalPages}
      onPageSizeChange={onPageSizeChange}
      onPrevPage={onPrevPage}
      onNextPage={onNextPage}
      maxHeight="400px"
    />
  )
}
