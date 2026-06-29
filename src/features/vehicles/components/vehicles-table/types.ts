import { Vehicle } from '../../vehicle.types'

export type VehiclesTableProps = {
  items: Vehicle[]
  isLoading: boolean
  page: number
  pageSize: number
  totalPages: number
  onUpdate: (id: string) => void
  onDelete: (vehicle: Vehicle) => void
  onViewHistory: (id: string) => void
  onPageSizeChange: (pageSize: string) => void
  onPrevPage?: () => void
  onNextPage?: () => void
}

export type VehicleRow = {
  chassi: string
  model: string
  brand: string
  gama: string
  registerType: number
  active: boolean
  vehicle: Vehicle
}

export type BuildColumnsProps = {
  onUpdate: (id: string) => void
  onDelete: (vehicle: Vehicle) => void
  onViewHistory: (id: string) => void
}
