import axios from 'axios'
import { ApiError, ApiErrorBody } from '@/shared/libs/api-error'

const ERROR_CODE_MAP: Record<string, string> = {
  // Auth
  'AUTH.UNAUTHORIZED': 'errorAuthUnauthorized',
  'AUTH.INVALID_TOKEN': 'errorAuthInvalidToken',
  'AUTH.ACCESS_DENIED': 'errorAuthAccessDenied',
  'AUTH.USER_NOT_FOUND': 'errorAuthUserNotFound',

  // Validation
  'VALIDATION.REQUIRED': 'errorValidationRequired',
  'VALIDATION.INVALID_EMAIL': 'errorValidationInvalidEmail',

  // Server
  'SERVER.INTERNAL_ERROR': 'errorServerInternalError',
  'SERVER.NOT_FOUND': 'errorServerNotFound',
  'SERVER.INVALID_REQUEST': 'errorServerInvalidRequest',
  'SERVER.UNPROCESSABLE_ENTITY': 'errorServerUnprocessableEntity',
}

export function getErrorI18nKey(error: unknown): string {
  if (error instanceof ApiError) {
    const code = error.getErrorCode()
    if (code) return ERROR_CODE_MAP[code] ?? 'errorDefault'
    return 'errorDefault'
  }

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined
    const code = data?.errors?.[0]?.code
    if (code) return ERROR_CODE_MAP[code] ?? 'errorDefault'
    return 'errorDefault'
  }

  return 'errorDefault'
}
