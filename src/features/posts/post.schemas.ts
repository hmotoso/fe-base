import type { TFunction } from 'i18next'
import { z } from 'zod'

export const createPostSchema = (t: TFunction<'errors'>) =>
  z.object({
    title: z.string().min(1, t('errorValidationRequired')),
    body: z.string().min(10, t('errorValidationMinLength', { min: 10 })),
    userId: z.number().min(1, t('errorValidationRequired')),
    tags: z.string().optional(),
  })
