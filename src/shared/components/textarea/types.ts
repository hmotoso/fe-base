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
  textarea?: string
  description?: string
  error?: string
}

type CommonTextareaProps = Omit<ComponentProps<'textarea'>, 'id'> & {
  label?: string
  id?: string
  description?: string
  maxLength?: number
  classNames?: ClassNames
}

export type StandaloneTextareaProps = CommonTextareaProps & {
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type RHFTextareaProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonTextareaProps & {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: {
    invalid: boolean
    error?: FieldError
  }
  invalid?: never
  error?: never
}

export type TextareaProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = StandaloneTextareaProps | RHFTextareaProps<TFieldValues, TName>
