import { Table } from '@/shared/components'
import { columns } from './columns'
import { historyItemsToRows } from './adapters'
import { VehicleHistoryTableProps } from './types'

export function VehicleHistoryTable({
  items,
  isLoading,
  page,
  pageSize,
  totalPages,
  onPageSizeChange,
  onPrevPage,
  onNextPage,
}: VehicleHistoryTableProps) {
  return (
    <Table
      items={historyItemsToRows(items)}
      columns={columns}
      isLoading={isLoading}
      page={page}
      pageSize={pageSize}
      totalPages={totalPages}
      onPageSizeChange={onPageSizeChange}
      onPrevPage={onPrevPage}
      onNextPage={onNextPage}
      maxHeight="500px"
    />
  )
}
