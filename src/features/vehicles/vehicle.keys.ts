import { GetVehiclesParams, GetVehicleHistoryParams } from './vehicle.types'

export const vehicleKeys = {
  all: ['vehicles'] as const,
  lists: () => [...vehicleKeys.all, 'list'] as const,
  list: (params: GetVehiclesParams) =>
    [...vehicleKeys.lists(), params] as const,
  details: () => [...vehicleKeys.all, 'detail'] as const,
  detail: (id: string) => [...vehicleKeys.details(), id] as const,
  history: (params: GetVehicleHistoryParams) =>
    [...vehicleKeys.all, 'history', params] as const,
}
