import { Badge } from './badge'
import { cn } from '@/shared/libs/utils'

type BooleanBadgeProps = {
  value: boolean
  labels?: { true: string; false: string }
  className?: string
}

export function BooleanBadge({
  value,
  labels = { true: 'Sim', false: 'Não' },
  className,
}: BooleanBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        value
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-red-200 bg-red-50 text-red-700',
        className,
      )}
    >
      {value ? labels.true : labels.false}
    </Badge>
  )
}
