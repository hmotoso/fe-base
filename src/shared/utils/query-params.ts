export function buildQueryParams(dto: Record<string, unknown>) {
  const params = Object.entries(dto)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    )
    .reduce<Record<string, string>>(
      (acc, [key, value]) => ({ ...acc, [key]: String(value) }),
      {},
    )

  return new URLSearchParams(params).toString()
}
