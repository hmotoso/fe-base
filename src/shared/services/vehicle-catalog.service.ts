import { api } from '@/shared/libs/axios'

export type VehicleCatalogItem = {
  id: string
  description: string
}

export async function fetchBrands(): Promise<VehicleCatalogItem[]> {
  return await api.get<VehicleCatalogItem[]>('/Brand').then((r) => r.data)
}

export async function fetchGamas(): Promise<VehicleCatalogItem[]> {
  return await api.get<VehicleCatalogItem[]>('/Gama').then((r) => r.data)
}

export async function fetchGroupFamilies(): Promise<VehicleCatalogItem[]> {
  return await api.get<VehicleCatalogItem[]>('/GroupFamily').then((r) => r.data)
}

export async function fetchFamilies(
  gamaId: string,
): Promise<VehicleCatalogItem[]> {
  return await api
    .get<VehicleCatalogItem[]>(`/Family?idGama=${gamaId}`)
    .then((r) => r.data)
}

export async function fetchVehicleModels(
  gamaId?: string,
): Promise<VehicleCatalogItem[]> {
  const url = gamaId ? `/VehicleModel?idGama=${gamaId}` : '/VehicleModel'
  return await api.get<VehicleCatalogItem[]>(url).then((r) => r.data)
}
