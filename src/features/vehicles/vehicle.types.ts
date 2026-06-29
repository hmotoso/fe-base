import { VehicleCatalogItem } from '@/shared/services'
import { z } from 'zod'
import { createVehicleSchema } from './vehicle.schemas'

// ── Entidades de domínio ───────────────────────────────────────────────────

export type Brand = VehicleCatalogItem & { code: string }
export type Gama = VehicleCatalogItem & { code: string }

export type Vehicle = {
  id: string
  chassi: string
  modelId: string
  gamaId: string
  brandId: string
  brand: { id: string; code: string; description: string }
  gama: { id: string; code: string; description: string }
  model: { id: string; description: string }
  registerType: number
  active: boolean
  isBlocked?: boolean
  createdAt: string
  updatedAt: string | null
}

export type VehicleHistoryUser = {
  id: string
  description: string
}

export type VehicleHistoryItem = {
  id: string
  vehicleId: string
  eventType: string
  occurredAt: string
  user: VehicleHistoryUser | null
  previousValue: string | null
  newValue: string | null
  description: string
}

// ── Params (query string — leitura) ───────────────────────────────────────

export type GetVehiclesParams = {
  pageNumber: number
  pageSize: number
  chassi?: string
  brandId?: string
  gamaId?: string
  modelId?: string
  registerType?: string
  active?: boolean
}

export type GetVehicleHistoryParams = {
  vehicleId: string
  pageNumber: number
  pageSize: number
  eventType?: string
  from?: string
  to?: string
}

// ── DTOs (body de escrita) ─────────────────────────────────────────────────

export type CreateVehicleDTO = {
  chassi: string
  modelId: string
  gamaId: string
  brandId: string
  registerType: number
}

export type UpdateVehicleDTO = Omit<CreateVehicleDTO, 'registerType'>

// ── Respostas da API ───────────────────────────────────────────────────────

export type VehiclesResponse = {
  items: Vehicle[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
}

export type VehicleDetailResponse = {
  id: string
  chassi: string
  modelId: string
  gamaId: string
  brandId: string
  active: boolean
  status?: string
}

export type VehicleHistoryResponse = {
  items: VehicleHistoryItem[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
}

export type ExportVehiclesParams = {
  pageNumber: number
  pageSize: number
  chassi?: string
  brandId?: string
  gamaId?: string
  modelId?: string
  registerType?: string
}

// ── FormValues ─────────────────────────────────────────────────────────────

export type VehicleFormValues = z.infer<ReturnType<typeof createVehicleSchema>>
