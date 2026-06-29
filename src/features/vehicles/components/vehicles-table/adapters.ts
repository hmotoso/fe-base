import { Vehicle } from '../../vehicle.types'
import { VehicleRow } from './types'

export function vehicleToRow(vehicle: Vehicle): VehicleRow {
  return {
    chassi: vehicle.chassi,
    model: vehicle.model?.description ?? '',
    brand: vehicle.brand?.description ?? '',
    gama: vehicle.gama?.description ?? '',
    registerType: vehicle.registerType,
    active: vehicle.active,
    vehicle,
  }
}

export function vehiclesToRows(vehicles: Vehicle[]): VehicleRow[] {
  return vehicles.map(vehicleToRow)
}
