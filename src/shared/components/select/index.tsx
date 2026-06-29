import { Loader2, RefreshCw } from 'lucide-react'
import {
  Field as FieldPrimitive,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../ui/field'
import {
  Select as SelectPrimitive,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { cn } from '@/shared/libs/utils'
import { FieldValues, FieldPath } from 'react-hook-form'
import { SelectProps } from './types'

export function Select<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  label,
  id,
  options,
  placeholder,
  description,
  disabled,
  isLoading,
  isError,
  onRetry,
  startIcon,
  emptyMessage,
  classNames,
  ...rest
}: SelectProps<TFieldValues, TName>) {
  const name = rest.field?.name ?? id
  const value = rest.field ? rest.field.value : rest.value
  const handleChange = rest.field ? rest.field.onChange : rest.onChange
  const invalid = rest.field ? rest.fieldState.invalid : (rest.invalid ?? false)
  const error = rest.field
    ? rest.fieldState.error
    : rest.error
      ? { message: rest.error }
      : undefined

  const selectElement = (
    <div className="relative">
      <SelectPrimitive
        name={name}
        value={value}
        onValueChange={handleChange}
        disabled={disabled ?? isLoading ?? isError}
      >
        <SelectTrigger
          id={id}
          aria-invalid={invalid}
          className={cn(
            'w-full',
            isError && '[&>*:last-child]:hidden',
            classNames?.trigger,
          )}
        >
          {isLoading ? (
            <span className="text-muted-foreground flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              Loading...
            </span>
          ) : isError ? (
            <span className="text-muted-foreground">Failed to load</span>
          ) : (
            <>
              {startIcon}
              <SelectValue placeholder={placeholder ?? 'Select'} />
            </>
          )}
        </SelectTrigger>
        <SelectContent>
          {options.length === 0 && emptyMessage
            ? emptyMessage
            : options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={classNames?.item}
                >
                  {option.label}
                </SelectItem>
              ))}
        </SelectContent>
      </SelectPrimitive>

      {isError && onRetry && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRetry()
          }}
          className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-8 items-center justify-center transition-colors"
          aria-label="Retry"
        >
          <RefreshCw className="size-4" />
        </button>
      )}
    </div>
  )

  if (!label && !description) {
    return (
      <>
        {selectElement}
        {invalid && (
          <FieldError
            errors={[error]}
            className={cn('text-left', classNames?.error)}
          />
        )}
      </>
    )
  }

  return (
    <FieldPrimitive data-invalid={invalid} className={classNames?.root}>
      {label && (
        <FieldLabel htmlFor={id} className={classNames?.label}>
          {label}
        </FieldLabel>
      )}

      {selectElement}

      {description && (
        <FieldDescription className={classNames?.description}>
          {description}
        </FieldDescription>
      )}

      {invalid && (
        <FieldError
          errors={[error]}
          className={cn('text-left', classNames?.error)}
        />
      )}
    </FieldPrimitive>
  )
}
