export interface ApiErrorBody {
  errors?: Array<{
    code: string
    field: string | null
    message?: string
  }>
  error?: string
  message?: string
  title?: string
}

export class ApiError extends Error {
  readonly statusCode: number
  readonly body: ApiErrorBody

  constructor(message: string, statusCode: number, body: ApiErrorBody) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.body = body
  }

  getErrorCode(): string | null {
    return this.body.errors?.[0]?.code ?? null
  }

  getErrorField(): string | null {
    return this.body.errors?.[0]?.field ?? null
  }
}
