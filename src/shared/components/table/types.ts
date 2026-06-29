import { ColumnDef } from '@tanstack/react-table'

export type ColumnType<T> = ColumnDef<T>

export type ColumnHref<T> = Array<{ route: string; param?: keyof T }>

export type TableProps<T> = {
  items: T[]
  columns: Array<ColumnType<T>>
  onRowClick?: (item: T) => void
  notFoundMessage?: string
  isLoading: boolean
  page: number
  pageSize: number
  totalPages: number
  onPageSizeChange: (pageSize: string) => void
  onPrevPage?: () => void
  onNextPage?: () => void
  maxHeight?: string
  bordered?: boolean
  striped?: boolean
  fixedColumnWidth?: boolean
  containerClassName?: string
  enableRowSelection?: boolean
  onRowSelectionChange?: (selectedRows: T[]) => void
  getRowId?: (row: T) => string
  canSelectRow?: (row: T) => boolean
  resetSelectionKey?: unknown
  getRowClassName?: (item: T) => string
}
