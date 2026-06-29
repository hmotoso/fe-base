export type StatusFilter = 'all' | 'active' | 'inactive'
export type SystemFilter = 'all' | 'system' | 'non-system'

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'inactive', label: 'Inativos' },
]

export const SYSTEM_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'system', label: 'Sistema' },
  { value: 'non-system', label: 'Não sistema' },
]

export function statusToBoolean(v: StatusFilter): boolean | undefined {
  if (v === 'active') return true
  if (v === 'inactive') return false
  return undefined
}

export function systemToBoolean(v: SystemFilter): boolean | undefined {
  if (v === 'system') return true
  if (v === 'non-system') return false
  return undefined
}
