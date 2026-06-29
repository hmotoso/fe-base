import { Field as FieldPrimitive, FieldError, FieldLabel } from '../ui/field'
import { Switch as SwitchPrimitive } from '../ui/switch'
import { cn } from '@/shared/libs/utils'
import { FieldValues, FieldPath } from 'react-hook-form'
import { SwitchProps } from './types'

export function Switch<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: SwitchProps<TFieldValues, TName>) {
  const { label, id, classNames, ...allRest } = props
  const {
    field,
    fieldState,
    invalid: invalidProp,
    error: errorProp,
    checked: checkedProp,
    onCheckedChange: onCheckedChangeProp,
    ...switchProps
  } = allRest

  const invalid = field
    ? (fieldState?.invalid ?? false)
    : (invalidProp ?? false)
  const error = field
    ? fieldState?.error
    : errorProp
      ? { message: errorProp }
      : undefined

  const resolvedChecked = field ? field.value : checkedProp
  const resolvedOnCheckedChange = field ? field.onChange : onCheckedChangeProp

  const switchElement = (
    <SwitchPrimitive
      {...switchProps}
      id={id}
      checked={resolvedChecked}
      onCheckedChange={resolvedOnCheckedChange}
      aria-invalid={invalid}
    />
  )

  if (!label) {
    return (
      <>
        {switchElement}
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
    <FieldPrimitive
      orientation="horizontal"
      data-invalid={invalid}
      className={cn(classNames?.root)}
    >
      <FieldLabel
        htmlFor={id}
        className={cn('cursor-pointer', classNames?.label)}
      >
        {label}
      </FieldLabel>

      {switchElement}

      {invalid && (
        <FieldError
          errors={[error]}
          className={cn('text-left', classNames?.error)}
        />
      )}
    </FieldPrimitive>
  )
}
