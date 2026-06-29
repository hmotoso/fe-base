import {
  Field as FieldPrimitive,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '../ui/input-group'
import { cn } from '@/shared/libs/utils'
import { FieldValues, FieldPath } from 'react-hook-form'
import { TextareaProps } from './types'

export function Textarea<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: TextareaProps<TFieldValues, TName>) {
  const { label, id, description, maxLength, classNames, ...allRest } = props
  const {
    field,
    fieldState,
    invalid: invalidProp,
    error: errorProp,
    className: textareaClassName,
    ...textareaProps
  } = allRest

  const invalid = field
    ? (fieldState?.invalid ?? false)
    : (invalidProp ?? false)
  const error = field
    ? fieldState?.error
    : errorProp
      ? { message: errorProp }
      : undefined

  const currentLength = maxLength
    ? String((field ? field.value : textareaProps.value) ?? '').length
    : 0

  const textareaElement = (
    <InputGroup>
      <InputGroupTextarea
        {...(field ?? {})}
        {...textareaProps}
        id={id}
        aria-invalid={invalid}
        className={cn(textareaClassName, classNames?.textarea)}
      />
      {maxLength && (
        <InputGroupAddon align="block-end">
          <InputGroupText className="tabular-nums">
            {currentLength}/{maxLength} characters
          </InputGroupText>
        </InputGroupAddon>
      )}
    </InputGroup>
  )

  if (!label && !description) {
    return (
      <>
        {textareaElement}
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
      {label && (
        <FieldLabel htmlFor={id} className={cn(classNames?.label)}>
          {label}
        </FieldLabel>
      )}

      {textareaElement}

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
