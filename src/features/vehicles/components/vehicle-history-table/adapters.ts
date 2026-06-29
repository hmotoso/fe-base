import { VehicleHistoryItem } from '../../vehicle.types'
import { VehicleHistoryRow } from './types'

export function historyItemToRow(item: VehicleHistoryItem): VehicleHistoryRow {
  return {
    occurredAt: item.occurredAt,
    eventType: item.eventType,
    description: item.description,
    previousValue: item.previousValue,
    newValue: item.newValue,
    userName: item.user?.description ?? '—',
  }
}

export function historyItemsToRows(
  items: VehicleHistoryItem[],
): VehicleHistoryRow[] {
  return items.map(historyItemToRow)
}
