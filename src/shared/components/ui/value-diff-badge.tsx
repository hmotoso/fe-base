import { Badge } from './badge'

type ValueDiffBadgeProps = {
  previousValue: string | null
  newValue: string | null
}

export function ValueDiffBadge({
  previousValue,
  newValue,
}: ValueDiffBadgeProps) {
  if (!previousValue && !newValue) return <span>—</span>

  return (
    <div className="flex items-center gap-2 text-xs">
      {previousValue && (
        <Badge
          variant="outline"
          className="border-red-200 bg-red-50 text-red-700 line-through"
        >
          {previousValue}
        </Badge>
      )}
      {previousValue && newValue && <span>→</span>}
      {newValue && (
        <Badge
          variant="outline"
          className="border-emerald-200 bg-emerald-50 text-emerald-700"
        >
          {newValue}
        </Badge>
      )}
    </div>
  )
}
