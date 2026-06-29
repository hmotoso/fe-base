import type { TFunction } from 'i18next'
import { z } from 'zod'

export const REGISTER_TYPE_OPTIONS = [
  { label: 'Comum', value: '0' },
  { label: 'Esportivo', value: '1' },
] as const

export const createVehicleSchema = (t: TFunction<'errors'>) =>
  z.object({
    chassi: z
      .string()
      .length(17, t('errorValidationExactLength', { chars: 17 })),
    brandId: z.string().min(1, t('errorValidationRequired')),
    gamaId: z.string().min(1, t('errorValidationRequired')),
    modelId: z.string().min(1, t('errorValidationRequired')),
  })
