import { Vehicle, VehicleHistoryItem } from '@/features/vehicles/vehicle.types'

const BRANDS = [
  { id: 'brand-1', code: 'VW', description: 'Volkswagen' },
  { id: 'brand-2', code: 'TOY', description: 'Toyota' },
  { id: 'brand-3', code: 'FRD', description: 'Ford' },
  { id: 'brand-4', code: 'CHV', description: 'Chevrolet' },
  { id: 'brand-5', code: 'HON', description: 'Honda' },
]

const GAMAS = [
  { id: 'gama-1', code: 'PASS', description: 'Passenger' },
  { id: 'gama-2', code: 'COMM', description: 'Commercial' },
  { id: 'gama-3', code: 'LUX', description: 'Luxury' },
]

const MODELS = [
  { id: 'vm-1', description: 'Golf', gamaId: 'gama-1' },
  { id: 'vm-2', description: 'Polo', gamaId: 'gama-1' },
  { id: 'vm-3', description: 'Jetta', gamaId: 'gama-1' },
  { id: 'vm-4', description: 'Passat', gamaId: 'gama-1' },
  { id: 'vm-5', description: 'Gol', gamaId: 'gama-1' },
  { id: 'vm-6', description: 'Kombi', gamaId: 'gama-2' },
  { id: 'vm-7', description: 'Amarok', gamaId: 'gama-2' },
  { id: 'vm-8', description: 'Corolla', gamaId: 'gama-1' },
  { id: 'vm-9', description: 'Hilux', gamaId: 'gama-2' },
  { id: 'vm-10', description: 'Mustang', gamaId: 'gama-3' },
]

function buildChassi(index: number): string {
  const base = `9BW${String(index).padStart(4, '0')}XVT`
  return `${base}${String(index * 7 + 100).padStart(6, '0')}`
}

export const MOCK_VEHICLES: Vehicle[] = Array.from({ length: 20 }, (_, i) => {
  const index = i + 1
  const brand = BRANDS[i % BRANDS.length]
  const gama = GAMAS[i % GAMAS.length]
  const model = MODELS[i % MODELS.length]
  const year = 2023 + (i % 2)
  const month = String((i % 12) + 1).padStart(2, '0')
  const day = String((i % 28) + 1).padStart(2, '0')

  return {
    id: `vehicle-${index}`,
    chassi: buildChassi(index),
    modelId: model.id,
    gamaId: gama.id,
    brandId: brand.id,
    brand,
    gama,
    model,
    registerType: i % 2,
    active: i % 5 !== 4,
    isBlocked: i % 7 === 0,
    createdAt: `${year}-${month}-${day}T10:00:00Z`,
    updatedAt: i % 3 === 0 ? null : `${year}-${month}-${day}T18:30:00Z`,
  }
})

const EVENT_TYPES = [
  'Created',
  'Updated',
  'Activated',
  'Deactivated',
  'Blocked',
]
const USERS = [
  { id: 'user-1', description: 'Alice Oliveira' },
  { id: 'user-2', description: 'Bruno Santos' },
  { id: 'user-3', description: 'Carla Mendes' },
]

export const MOCK_VEHICLE_HISTORY: VehicleHistoryItem[] = MOCK_VEHICLES.flatMap(
  (vehicle, vi) =>
    Array.from({ length: 4 }, (_, i) => {
      const eventIndex = vi * 4 + i
      const eventType = EVENT_TYPES[eventIndex % EVENT_TYPES.length]
      const year = 2024
      const month = String((eventIndex % 12) + 1).padStart(2, '0')
      const day = String((eventIndex % 28) + 1).padStart(2, '0')

      return {
        id: `history-${vehicle.id}-${i + 1}`,
        vehicleId: vehicle.id,
        eventType,
        occurredAt: `${year}-${month}-${day}T${String(8 + i).padStart(2, '0')}:00:00Z`,
        user: USERS[eventIndex % USERS.length],
        previousValue: i > 0 ? `prev-value-${eventIndex}` : null,
        newValue: `new-value-${eventIndex + 1}`,
        description: `Vehicle ${eventType.toLowerCase()} by ${USERS[eventIndex % USERS.length].description}`,
      }
    }),
)
