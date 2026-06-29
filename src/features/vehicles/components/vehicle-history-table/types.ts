import { VehicleHistoryItem } from '../../vehicle.types'

export type VehicleHistoryTableProps = {
  items: VehicleHistoryItem[]
  isLoading: boolean
  page: number
  pageSize: number
  totalPages: number
  onPageSizeChange: (pageSize: string) => void
  onPrevPage: () => void
  onNextPage: () => void
}

export type VehicleHistoryRow = {
  occurredAt: string
  eventType: string
  description: string
  previousValue: string | null
  newValue: string | null
  userName: string
}
