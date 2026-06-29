import { LucideIcon } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/shared/libs/utils'

type TableActionButtonProps = {
  icon: LucideIcon
  title: string
  onClick: () => void
  variant?: 'default' | 'destructive'
}

export function TableActionButton({
  icon: Icon,
  title,
  onClick,
  variant = 'default',
}: TableActionButtonProps) {
  return (
    <Button
      className={cn(
        'h-5 w-5',
        variant === 'destructive'
          ? 'text-destructive hover:text-destructive hover:bg-destructive/10'
          : 'hover:bg-primary/10',
      )}
      variant="ghost"
      size="icon"
      title={title}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
    >
      <Icon className="h-4 w-4" />
    </Button>
  )
}
