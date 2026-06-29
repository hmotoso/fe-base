import { api } from '@/shared/libs/axios'
import { buildQueryParams } from '@/shared/utils/query-params'
import {
  CreateVehicleDTO,
  ExportVehiclesParams,
  GetVehicleHistoryParams,
  GetVehiclesParams,
  UpdateVehicleDTO,
  VehicleDetailResponse,
  VehicleHistoryResponse,
  VehiclesResponse,
} from './vehicle.types'

export async function fetchVehicles(
  params: GetVehiclesParams,
): Promise<VehiclesResponse> {
  const query = buildQueryParams(params)

  const response = await api.get<VehiclesResponse>(`/Vehicle?${query}`)
  return response.data
}

export async function fetchVehicleById(
  id: string,
): Promise<VehicleDetailResponse> {
  const response = await api.get<VehicleDetailResponse>(`/Vehicle/${id}`)
  return response.data
}

export async function createVehicle(dto: CreateVehicleDTO): Promise<void> {
  await api.post('/Vehicle', dto)
}

export async function updateVehicle(
  id: string,
  dto: UpdateVehicleDTO,
): Promise<void> {
  await api.put(`/Vehicle/${id}`, dto)
}

export async function deleteVehicle(id: string): Promise<void> {
  await api.delete(`/Vehicle/${id}`)
}

export async function fetchVehicleHistory(
  params: GetVehicleHistoryParams,
): Promise<VehicleHistoryResponse> {
  const query = buildQueryParams(params)

  const response = await api.get<VehicleHistoryResponse>(
    `/Vehicle/${params.vehicleId}/history?${query}`,
  )
  return response.data
}

export async function exportVehicles(
  params: ExportVehiclesParams,
): Promise<Blob> {
  const query = buildQueryParams(params)

  const response = await api.get<Blob>(`/Vehicle/export?${query}`, {
    headers: { Accept: 'application/octet-stream' },
    responseType: 'blob',
  })
  return response.data
}
