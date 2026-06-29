import { Badge } from './badge'
import { cn } from '@/shared/libs/utils'

type EnumBadgeProps<T extends string> = {
  value: T
  colorMap: Record<T, string>
  labelMap?: Record<T, string>
  label?: string
  className?: string
}

export function EnumBadge<T extends string>({
  value,
  colorMap,
  labelMap,
  label,
  className,
}: EnumBadgeProps<T>) {
  const resolvedLabel = label ?? labelMap?.[value] ?? value

  return (
    <Badge variant="outline" className={cn(colorMap[value], className)}>
      {resolvedLabel}
    </Badge>
  )
}
