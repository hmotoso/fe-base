import { z } from 'zod'

export const vehicleHistoryFilterSchema = z.object({
  eventType: z.string(),
  dateRange: z
    .object({
      from: z.date().optional(),
      to: z.date().optional(),
    })
    .optional(),
})

export type VehicleHistoryFilterForm = z.infer<
  typeof vehicleHistoryFilterSchema
>
