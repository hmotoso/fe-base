import { Field as FieldPrimitive, FieldError, FieldLabel } from '../ui/field'
import { Input as InputPrimitive } from '../ui/input'
import { cn } from '@/shared/libs/utils'
import { FieldValues, FieldPath } from 'react-hook-form'
import { InputProps } from './types'

export function Input<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: InputProps<TFieldValues, TName>) {
  const { label, id, classNames, ...allRest } = props
  const {
    field,
    fieldState,
    invalid: invalidProp,
    error: errorProp,
    className: inputClassName,
    ...inputProps
  } = allRest

  const invalid = field
    ? (fieldState?.invalid ?? false)
    : (invalidProp ?? false)
  const error = field
    ? fieldState?.error
    : errorProp
      ? { message: errorProp }
      : undefined

  const inputElement = (
    <InputPrimitive
      {...(field ?? {})}
      {...inputProps}
      id={id}
      aria-invalid={invalid}
      className={cn(inputClassName, classNames?.input)}
    />
  )

  if (!label) {
    return (
      <>
        {inputElement}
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
    <FieldPrimitive data-invalid={invalid} className={cn(classNames?.root)}>
      <FieldLabel htmlFor={id} className={cn(classNames?.label)}>
        {label}
      </FieldLabel>

      {inputElement}

      {invalid && (
        <FieldError
          errors={[error]}
          className={cn('text-left', classNames?.error)}
        />
      )}
    </FieldPrimitive>
  )
}
