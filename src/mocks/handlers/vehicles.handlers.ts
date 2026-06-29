import { http, HttpResponse } from 'msw'
import {
  CreateVehicleDTO,
  UpdateVehicleDTO,
  Vehicle,
  VehicleDetailResponse,
  VehicleHistoryItem,
} from '@/features/vehicles/vehicle.types'
import {
  MOCK_BRANDS,
  MOCK_GAMAS,
  MOCK_VEHICLE_MODELS,
} from '../data/catalog.data'
import { MOCK_VEHICLES, MOCK_VEHICLE_HISTORY } from '../data/vehicles.data'

const BASE = import.meta.env.VITE_API_BASE_URL

let vehicles: Vehicle[] = [...MOCK_VEHICLES]
let history: VehicleHistoryItem[] = [...MOCK_VEHICLE_HISTORY]
let nextId = vehicles.length + 1

function toDetailResponse(vehicle: Vehicle): VehicleDetailResponse {
  return {
    id: vehicle.id,
    chassi: vehicle.chassi,
    modelId: vehicle.modelId,
    gamaId: vehicle.gamaId,
    brandId: vehicle.brandId,
    active: vehicle.active,
    status: vehicle.isBlocked
      ? 'blocked'
      : vehicle.active
        ? 'active'
        : 'inactive',
  }
}

export const vehiclesHandlers = [
  http.get(`${BASE}/Vehicle`, ({ request }) => {
    const url = new URL(request.url)
    const pageNumber = Number(url.searchParams.get('pageNumber')) || 1
    const pageSize = Number(url.searchParams.get('pageSize')) || 10
    const chassi = url.searchParams.get('chassi')
    const brandId = url.searchParams.get('brandId')
    const gamaId = url.searchParams.get('gamaId')
    const modelId = url.searchParams.get('modelId')
    const registerType = url.searchParams.get('registerType')
    const activeParam = url.searchParams.get('active')

    let filtered = [...vehicles]

    if (chassi)
      filtered = filtered.filter((v) =>
        v.chassi.toLowerCase().includes(chassi.toLowerCase()),
      )
    if (brandId) filtered = filtered.filter((v) => v.brandId === brandId)
    if (gamaId) filtered = filtered.filter((v) => v.gamaId === gamaId)
    if (modelId) filtered = filtered.filter((v) => v.modelId === modelId)
    if (registerType)
      filtered = filtered.filter((v) => v.registerType === Number(registerType))
    if (activeParam !== null)
      filtered = filtered.filter((v) => v.active === (activeParam === 'true'))

    const totalCount = filtered.length
    const totalPages = Math.ceil(totalCount / pageSize)
    const start = (pageNumber - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      items,
      pageNumber,
      pageSize,
      totalCount,
      totalPages,
      hasPrevious: pageNumber > 1,
      hasNext: pageNumber < totalPages,
    })
  }),

  http.get(`${BASE}/Vehicle/export`, ({ request }) => {
    const url = new URL(request.url)
    const chassi = url.searchParams.get('chassi')

    let filtered = [...vehicles]
    if (chassi)
      filtered = filtered.filter((v) =>
        v.chassi.toLowerCase().includes(chassi.toLowerCase()),
      )

    const csvHeader = 'id,chassi,vp,van,brandId,gamaId,modelId,active\n'
    const csvRows = filtered
      .map(
        (v) =>
          `${v.id},${v.chassi},${v.vp},${v.van ?? ''},${v.brandId},${v.gamaId},${v.modelId},${v.active}`,
      )
      .join('\n')

    return new HttpResponse(csvHeader + csvRows, {
      headers: { 'Content-Type': 'application/octet-stream' },
    })
  }),

  http.get(`${BASE}/Vehicle/:id/history`, ({ params, request }) => {
    const url = new URL(request.url)
    const pageNumber = Number(url.searchParams.get('pageNumber')) || 1
    const pageSize = Number(url.searchParams.get('pageSize')) || 10
    const eventType = url.searchParams.get('eventType')

    let filtered = history.filter((h) => h.vehicleId === params.id)
    if (eventType) filtered = filtered.filter((h) => h.eventType === eventType)

    const totalCount = filtered.length
    const totalPages = Math.ceil(totalCount / pageSize)
    const start = (pageNumber - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      items,
      pageNumber,
      pageSize,
      totalCount,
      totalPages,
      hasPrevious: pageNumber > 1,
      hasNext: pageNumber < totalPages,
    })
  }),

  http.get(`${BASE}/Vehicle/:id`, ({ params }) => {
    const vehicle = vehicles.find((v) => v.id === params.id)
    if (!vehicle)
      return HttpResponse.json(
        { message: 'Vehicle not found' },
        { status: 404 },
      )
    return HttpResponse.json(toDetailResponse(vehicle))
  }),

  http.post(`${BASE}/Vehicle`, async ({ request }) => {
    const dto = (await request.json()) as CreateVehicleDTO
    const brand =
      MOCK_BRANDS.find((b) => b.id === dto.brandId) ?? MOCK_BRANDS[0]
    const gama = MOCK_GAMAS.find((g) => g.id === dto.gamaId) ?? MOCK_GAMAS[0]
    const model =
      MOCK_VEHICLE_MODELS.find((m) => m.id === dto.modelId) ??
      MOCK_VEHICLE_MODELS[0]
    const now = new Date().toISOString()

    const newVehicle: Vehicle = {
      id: `vehicle-${nextId++}`,
      chassi: dto.chassi,
      modelId: dto.modelId,
      gamaId: dto.gamaId,
      brandId: dto.brandId,
      brand,
      gama,
      model,
      registerType: dto.registerType,
      active: true,
      isBlocked: false,
      createdAt: now,
      updatedAt: null,
    }

    vehicles = [newVehicle, ...vehicles]
    return new HttpResponse(null, { status: 201 })
  }),

  http.put(`${BASE}/Vehicle/:id`, async ({ params, request }) => {
    const dto = (await request.json()) as UpdateVehicleDTO
    const index = vehicles.findIndex((v) => v.id === params.id)
    if (index === -1)
      return HttpResponse.json(
        { message: 'Vehicle not found' },
        { status: 404 },
      )

    const brand =
      MOCK_BRANDS.find((b) => b.id === dto.brandId) ?? vehicles[index].brand
    const gama =
      MOCK_GAMAS.find((g) => g.id === dto.gamaId) ?? vehicles[index].gama
    const model =
      MOCK_VEHICLE_MODELS.find((m) => m.id === dto.modelId) ??
      vehicles[index].model

    vehicles[index] = {
      ...vehicles[index],
      ...dto,
      brand,
      gama,
      model,
      updatedAt: new Date().toISOString(),
    }

    return new HttpResponse(null, { status: 204 })
  }),

  http.delete(`${BASE}/Vehicle/:id`, ({ params }) => {
    const index = vehicles.findIndex((v) => v.id === params.id)
    if (index === -1)
      return HttpResponse.json(
        { message: 'Vehicle not found' },
        { status: 404 },
      )

    vehicles = vehicles.filter((v) => v.id !== params.id)
    history = history.filter((h) => h.vehicleId !== params.id)
    return new HttpResponse(null, { status: 204 })
  }),
]
