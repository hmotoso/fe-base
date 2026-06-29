import { inferParserType } from 'nuqs'
import { vehicleHistoryFilterParsers } from '../../hooks/use-vehicle-history-filters'
import { VehicleHistoryFilterForm } from './schema'

export function filtersToForm(
  filters: inferParserType<typeof vehicleHistoryFilterParsers>,
): VehicleHistoryFilterForm {
  return {
    eventType: filters.eventType,
    dateRange:
      filters.from || filters.to
        ? {
            from: filters.from ? new Date(filters.from) : undefined,
            to: filters.to ? new Date(filters.to) : undefined,
          }
        : undefined,
  }
}

export function formToFilters(form: VehicleHistoryFilterForm) {
  return {
    eventType: form.eventType,
    from: form.dateRange?.from?.toISOString() ?? '',
    to: form.dateRange?.to?.toISOString() ?? '',
  }
}
