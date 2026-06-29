import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'

const PAGE_SIZE_OPTIONS = [5, 10, 50, 100] as const

interface PaginationProps {
  page: number
  pageSize: number
  totalPages: number
  onPageSizeChange: (value: string) => void
  onPrevPage?: () => void
  onNextPage?: () => void
}

export function Pagination({
  page,
  pageSize,
  totalPages,
  onPageSizeChange,
  onPrevPage,
  onNextPage,
}: PaginationProps) {
  return (
    <div className="flex h-13.5 items-center justify-between border-t px-4">
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <span>Itens por página</span>

        <Select value={String(pageSize)} onValueChange={onPageSizeChange}>
          <SelectTrigger className="w-20">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="text-muted-foreground flex items-center gap-4 text-sm">
        <span>
          {page} - {totalPages} de {totalPages}
        </span>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            onClick={onPrevPage}
            disabled={page <= 1 || !onPrevPage}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex h-[36px] w-[36px] items-center justify-center rounded-sm bg-[#28499F] align-middle text-white">
            {page}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={onNextPage}
            disabled={page >= totalPages || totalPages === 0 || !onNextPage}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
