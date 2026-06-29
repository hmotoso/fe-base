import type { TFunction } from 'i18next'
import { z } from 'zod'

export const createLoginSchema = (t: TFunction<'errors'>) =>
  z.object({
    email: z.email(t('errorValidationInvalidEmail')),
    password: z.string().min(1, t('errorValidationRequired')),
  })
