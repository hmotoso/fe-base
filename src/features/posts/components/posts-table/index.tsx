import { useMemo } from 'react'
import { Table } from '@/shared/components'
import { buildColumns } from './columns'
import { postsToRows } from './adapters'
import { PostsTableProps } from './types'

export function PostsTable({
  items,
  isLoading,
  page,
  pageSize,
  totalPages,
  onEdit,
  onDelete,
  onPageSizeChange,
  onPrevPage,
  onNextPage,
}: PostsTableProps) {
  const columns = useMemo(
    () => buildColumns({ onEdit, onDelete }),
    [onEdit, onDelete],
  )

  return (
    <Table
      items={postsToRows(items)}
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
