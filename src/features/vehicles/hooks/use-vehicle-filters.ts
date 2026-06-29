import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'

export const vehicleFilterParsers = {
  pageNumber: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger.withDefault(10),
  chassi: parseAsString.withDefault(''),
  brandId: parseAsString.withDefault(''),
  gamaId: parseAsString.withDefault(''),
  modelId: parseAsString.withDefault(''),
  registerType: parseAsString.withDefault(''),
}

export const EMPTY_VEHICLE_FILTERS = {
  chassi: vehicleFilterParsers.chassi.defaultValue,
  brandId: vehicleFilterParsers.brandId.defaultValue,
  gamaId: vehicleFilterParsers.gamaId.defaultValue,
  modelId: vehicleFilterParsers.modelId.defaultValue,
  registerType: vehicleFilterParsers.registerType.defaultValue,
}

export function useVehicleFilters() {
  const [filters, setFilters] = useQueryStates(vehicleFilterParsers)

  function applyFilters(next: Partial<typeof filters>) {
    void setFilters({ ...next, pageNumber: 1 })
  }

  function clearFilters() {
    void setFilters({ ...EMPTY_VEHICLE_FILTERS, pageNumber: 1 })
  }

  function setPage(pageNumber: number) {
    void setFilters({ pageNumber })
  }

  function setPageSize(pageSize: number) {
    void setFilters({ pageSize, pageNumber: 1 })
  }

  return { filters, applyFilters, clearFilters, setPage, setPageSize }
}
