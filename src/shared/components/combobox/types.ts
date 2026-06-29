import {
  FieldError,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'
import { ReactNode, RefObject } from 'react'

export type ComboboxOption = {
  value: string
  label: ReactNode
  searchLabel?: string
}

type ClassNames = {
  root?: string
  label?: string
  inputGroup?: string
  input?: string
  description?: string
  error?: string
}

type CommonComboboxProps = {
  label?: string
  id?: string
  options: ComboboxOption[]
  placeholder?: string
  description?: string
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  classNames?: ClassNames
  /** DOM element (or ref) to render the dropdown portal into — use when inside a Dialog */
  container?: HTMLElement | null | RefObject<HTMLElement | null>
}

export type StandaloneComboboxProps = CommonComboboxProps & {
  multiple?: false
  value?: string | null
  onChange?: (value: string | null) => void
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type MultiStandaloneComboboxProps = CommonComboboxProps & {
  multiple: true
  value?: string[]
  onChange?: (values: string[]) => void
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type RHFComboboxProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonComboboxProps & {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: {
    invalid: boolean
    error?: FieldError
  }
}

export type ComboboxProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> =
  | StandaloneComboboxProps
  | MultiStandaloneComboboxProps
  | RHFComboboxProps<TFieldValues, TName>
