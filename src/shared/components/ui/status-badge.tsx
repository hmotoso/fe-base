import { cn } from '@/shared/libs/utils'

type StatusBadgeProps = {
  active: boolean
  className?: string
}

export function StatusBadge({ active, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        active
          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        className,
      )}
    >
      {active ? 'Ativo' : 'Inativo'}
    </span>
  )
}
