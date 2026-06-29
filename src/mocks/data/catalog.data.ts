import { VehicleCatalogItem } from '@/shared/services/vehicle-catalog.service'

export type MockBrand = VehicleCatalogItem & { code: string }
export type MockGama = VehicleCatalogItem & { code: string }
export type MockFamily = VehicleCatalogItem & { gamaId: string }
export type MockVehicleModel = VehicleCatalogItem & { familyId: string }

export const MOCK_BRANDS: MockBrand[] = [
  { id: 'brand-1', code: 'VW', description: 'Volkswagen' },
  { id: 'brand-2', code: 'TOY', description: 'Toyota' },
  { id: 'brand-3', code: 'FRD', description: 'Ford' },
  { id: 'brand-4', code: 'CHV', description: 'Chevrolet' },
  { id: 'brand-5', code: 'HON', description: 'Honda' },
]

export const MOCK_GAMAS: MockGama[] = [
  { id: 'gama-1', code: 'PASS', description: 'Passenger' },
  { id: 'gama-2', code: 'COMM', description: 'Commercial' },
  { id: 'gama-3', code: 'LUX', description: 'Luxury' },
]

export const MOCK_GROUP_FAMILIES: VehicleCatalogItem[] = [
  { id: 'gf-1', description: 'Sedans' },
  { id: 'gf-2', description: 'SUVs' },
  { id: 'gf-3', description: 'Trucks' },
  { id: 'gf-4', description: 'Vans' },
]

export const MOCK_FAMILIES: MockFamily[] = [
  { id: 'fam-1', description: 'Compact', gamaId: 'gama-1' },
  { id: 'fam-2', description: 'Sedan', gamaId: 'gama-1' },
  { id: 'fam-3', description: 'Hatchback', gamaId: 'gama-1' },
  { id: 'fam-4', description: 'Van', gamaId: 'gama-2' },
  { id: 'fam-5', description: 'Pickup', gamaId: 'gama-2' },
  { id: 'fam-6', description: 'Sports', gamaId: 'gama-3' },
  { id: 'fam-7', description: 'Executive', gamaId: 'gama-3' },
]

export const MOCK_VEHICLE_MODELS: MockVehicleModel[] = [
  { id: 'vm-1', description: 'Golf', familyId: 'fam-1' },
  { id: 'vm-2', description: 'Polo', familyId: 'fam-1' },
  { id: 'vm-3', description: 'Jetta', familyId: 'fam-2' },
  { id: 'vm-4', description: 'Passat', familyId: 'fam-2' },
  { id: 'vm-5', description: 'Gol', familyId: 'fam-3' },
  { id: 'vm-6', description: 'Kombi', familyId: 'fam-4' },
  { id: 'vm-7', description: 'Amarok', familyId: 'fam-5' },
  { id: 'vm-8', description: 'Corolla', familyId: 'fam-2' },
  { id: 'vm-9', description: 'Hilux', familyId: 'fam-5' },
  { id: 'vm-10', description: 'Mustang', familyId: 'fam-6' },
]
