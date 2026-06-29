'use client'

import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { type DateRange } from 'react-day-picker'

import { cn } from '@/shared/libs/utils'
import { Button } from '../ui/button'
import { Calendar } from '../ui/calendar'
import { Field, FieldDescription, FieldError, FieldLabel } from '../ui/field'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { FieldPath, FieldValues } from 'react-hook-form'
import { DatePickerRangeProps } from './types'

export function DatePickerRange<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  label,
  id,
  placeholder = 'Selecione um período',
  description,
  disabled,
  classNames,
  numberOfMonths = 2,
  ...rest
}: DatePickerRangeProps<TFieldValues, TName>) {
  const value: DateRange | null | undefined = rest.field
    ? rest.field.value
    : rest.value
  const rawOnChange = rest.field ? rest.field.onChange : rest.onChange
  const handleChange = rawOnChange
    ? (v: DateRange | undefined) => {
        rawOnChange(v)
      }
    : undefined
  const invalid = rest.field ? rest.fieldState.invalid : (rest.invalid ?? false)
  const error = rest.field
    ? rest.fieldState.error
    : rest.error
      ? { message: rest.error }
      : undefined

  const triggerElement = (
    <div className="w-fit self-start">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid || undefined}
            className={cn(
              'justify-center px-2.5 font-normal',
              !value?.from && 'text-muted-foreground',
              invalid && 'border-destructive',
              classNames?.trigger,
            )}
          >
            <CalendarIcon className="mr-2 size-4 shrink-0" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, 'dd/MM/yyyy')} –{' '}
                  {format(value.to, 'dd/MM/yyyy')}
                </>
              ) : (
                format(value.from, 'dd/MM/yyyy')
              )
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={value?.from}
            selected={value ?? undefined}
            onSelect={handleChange}
            numberOfMonths={numberOfMonths}
          />
        </PopoverContent>
      </Popover>
    </div>
  )

  if (!label && !description) {
    return (
      <>
        {triggerElement}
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
    <Field data-invalid={invalid || undefined} className={classNames?.root}>
      {label && (
        <FieldLabel htmlFor={id} className={classNames?.label}>
          {label}
        </FieldLabel>
      )}

      {triggerElement}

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
    </Field>
  )
}
