import {
  FieldError,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'
import { ComponentProps } from 'react'

type ClassNames = {
  root?: string
  label?: string
  input?: string
  error?: string
}

type CommonInputProps = Omit<ComponentProps<'input'>, 'id'> & {
  label?: string
  id?: string
  classNames?: ClassNames
}

export type StandaloneInputProps = CommonInputProps & {
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type RHFInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonInputProps & {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: {
    invalid: boolean
    error?: FieldError
  }
  invalid?: never
  error?: never
}

export type InputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = StandaloneInputProps | RHFInputProps<TFieldValues, TName>
