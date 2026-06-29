import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table'
import { TableProps } from './types'
import {
  Table as TableComponent,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'
import { Pagination } from './pagination'
import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { cn } from '@/shared/libs/utils'

export function Table<T>({
  items,
  columns,
  onRowClick,
  notFoundMessage,
  isLoading,
  page,
  pageSize,
  totalPages,
  onPageSizeChange,
  onPrevPage,
  onNextPage,
  maxHeight,
  bordered = false,
  striped = false,
  fixedColumnWidth = false,
  containerClassName,
  enableRowSelection = false,
  onRowSelectionChange,
  getRowId,
  canSelectRow,
  resetSelectionKey,
  getRowClassName,
}: TableProps<T>) {
  'use no memo'
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})

  const selectionColumn: ColumnDef<T> = {
    id: 'select',
    size: 40,
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => {
            table.toggleAllPageRowsSelected(!!value)
          }}
          aria-label="Selecionar todas"
          onClick={(e) => {
            e.stopPropagation()
          }}
        />
      </div>
    ),
    cell: ({ row }) => {
      const canSelect = canSelectRow ? canSelectRow(row.original) : true
      return (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            disabled={!canSelect}
            onCheckedChange={(value) => {
              row.toggleSelected(!!value)
            }}
            aria-label="Selecionar linha"
            onClick={(e) => {
              e.stopPropagation()
            }}
          />
        </div>
      )
    },
  }

  const tableColumns = enableRowSelection
    ? [selectionColumn, ...columns]
    : columns

  // eslint-disable-next-line react-hooks/incompatible-library -- useReactTable returns new functions on every render by design; "use no memo" opts this component out of React Compiler
  const table = useReactTable({
    columns: tableColumns,
    data: items,
    getCoreRowModel: getCoreRowModel(),
    state: {
      rowSelection,
    },
    enableRowSelection: canSelectRow
      ? (row) => canSelectRow(row.original)
      : enableRowSelection,
    onRowSelectionChange: (updater) => {
      const newSelection =
        typeof updater === 'function' ? updater(rowSelection) : updater

      setRowSelection(newSelection)

      if (onRowSelectionChange) {
        const selectedRows = Object.keys(newSelection)
          .filter((key) => newSelection[key])
          .map((key) => {
            if (getRowId) {
              return items.find((item) => getRowId(item) === key)
            } else {
              const rowIndex = parseInt(key, 10)
              return items[rowIndex]
            }
          })
          .filter((item): item is T => item !== undefined)

        onRowSelectionChange(selectedRows)
      }
    },
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
  })

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [hasScroll, setHasScroll] = useState(false)

  useEffect(() => {
    setRowSelection({})
  }, [page, pageSize, resetSelectionKey])

  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollHeight, clientHeight } = scrollContainerRef.current
        setHasScroll(scrollHeight > clientHeight)
      }
    }

    checkScroll()

    const timeoutId = setTimeout(checkScroll, 100)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [items, isLoading])

  return (
    <>
      <div
        className={cn(
          'bg-card w-full overflow-hidden rounded-xl border',
          containerClassName,
        )}
      >
        {fixedColumnWidth ? (
          <div
            ref={scrollContainerRef}
            className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent overflow-x-auto overflow-y-auto hover:scrollbar-thumb-gray-400"
            style={maxHeight ? { maxHeight } : undefined}
          >
            <table
              className="table-fixed border-collapse"
              style={{ width: 'auto' }}
            >
              <thead className="h-13.5">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className="bg-card hover:bg-card border-b"
                  >
                    {headerGroup.headers.map((header, index) => {
                      const isFirst = index === 0
                      const isLast = index === headerGroup.headers.length - 1
                      return (
                        <th
                          className={`${isFirst ? 'pl-4' : ''} ${isLast ? 'pr-4' : ''} bg-card sticky top-0 z-10 h-13.5 border-b p-2 text-left text-sm font-medium whitespace-nowrap`}
                          key={header.id}
                          style={{
                            width: `${header.getSize()}px`,
                            minWidth: `${header.getSize()}px`,
                            maxWidth: `${header.getSize()}px`,
                          }}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={tableColumns.length}
                      className="h-24 pr-4 pl-4 text-center"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Carregando...</span>
                      </div>
                    </td>
                  </tr>
                ) : table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row, rowIndex) => (
                    <tr
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className={cn(
                        'hover:bg-muted/50 h-10 border-b transition-colors',
                        striped && rowIndex % 2 === 1 ? 'bg-muted/40' : '',
                        getRowClassName?.(row.original),
                      )}
                      onClick={(e) => {
                        e.stopPropagation()
                        onRowClick?.(row.original)
                      }}
                    >
                      {row.getVisibleCells().map((cell, index) => {
                        const isFirst = index === 0
                        const isLast =
                          index === row.getVisibleCells().length - 1
                        return (
                          <td
                            className={`${isFirst ? 'pl-4' : ''} ${isLast ? 'pr-4' : ''} ${bordered ? 'border-l' : ''} p-2`}
                            key={cell.id}
                            style={{
                              width: `${cell.column.getSize()}px`,
                              minWidth: `${cell.column.getSize()}px`,
                              maxWidth: `${cell.column.getSize()}px`,
                            }}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={tableColumns.length}
                      className="h-24 pr-4 pl-4 text-center"
                    >
                      {notFoundMessage ?? 'Itens não encontrados.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <div
              className="overflow-hidden"
              style={hasScroll ? { paddingRight: '12px' } : undefined}
            >
              <TableComponent className="w-full table-fixed">
                <TableHeader className="h-13.5">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                      key={headerGroup.id}
                      className="bg-card hover:bg-card"
                    >
                      {headerGroup.headers.map((header, index) => {
                        const isFirst = index === 0
                        const isLast = index === headerGroup.headers.length - 1
                        return (
                          <TableHead
                            className={`${isFirst ? 'pl-4' : ''} ${isLast ? 'pr-4' : ''}`}
                            key={header.id}
                            style={{ width: header.getSize() }}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
              </TableComponent>
            </div>

            <div
              ref={scrollContainerRef}
              className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent overflow-y-auto hover:scrollbar-thumb-gray-400"
              style={maxHeight ? { maxHeight } : undefined}
            >
              <TableComponent className="w-full table-fixed">
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={tableColumns.length}
                        className="h-24 pr-4 pl-4 text-center"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Carregando...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row, rowIndex) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                        className={cn(
                          'h-10',
                          striped && rowIndex % 2 === 1 ? 'bg-muted/40' : '',
                          getRowClassName?.(row.original),
                        )}
                        onClick={(e) => {
                          e.stopPropagation()
                          onRowClick?.(row.original)
                        }}
                      >
                        {row.getVisibleCells().map((cell, index) => {
                          const isFirst = index === 0
                          const isLast =
                            index === row.getVisibleCells().length - 1
                          return (
                            <TableCell
                              className={`overflow-hidden ${isFirst ? 'pl-4' : ''} ${isLast ? 'pr-4' : ''} ${bordered ? 'border-l' : ''}`}
                              key={cell.id}
                              style={{ width: cell.column.getSize() }}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={tableColumns.length}
                        className="h-24 pr-4 pl-4 text-center"
                      >
                        {notFoundMessage ?? 'Itens não encontrados.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </TableComponent>
            </div>
          </>
        )}

        <Pagination
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          onPageSizeChange={onPageSizeChange}
          onPrevPage={onPrevPage}
          onNextPage={onNextPage}
        />
      </div>
    </>
  )
}
