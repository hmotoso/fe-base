import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'

export const vehicleHistoryFilterParsers = {
  pageNumber: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger.withDefault(10),
  eventType: parseAsString.withDefault(''),
  from: parseAsString.withDefault(''),
  to: parseAsString.withDefault(''),
}

export const EMPTY_VEHICLE_HISTORY_FILTERS = {
  eventType: vehicleHistoryFilterParsers.eventType.defaultValue,
  from: vehicleHistoryFilterParsers.from.defaultValue,
  to: vehicleHistoryFilterParsers.to.defaultValue,
}

export function useVehicleHistoryFilters() {
  const [filters, setFilters] = useQueryStates(vehicleHistoryFilterParsers)

  function applyFilters(next: Partial<typeof filters>) {
    void setFilters({ ...next, pageNumber: 1 })
  }

  function clearFilters() {
    void setFilters({ eventType: '', from: '', to: '', pageNumber: 1 })
  }

  function setPage(pageNumber: number) {
    void setFilters({ pageNumber })
  }

  function setPageSize(pageSize: number) {
    void setFilters({ pageSize, pageNumber: 1 })
  }

  return { filters, applyFilters, clearFilters, setPage, setPageSize }
}
