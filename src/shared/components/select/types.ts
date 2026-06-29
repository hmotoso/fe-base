import {
  FieldError,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'

export type SelectOption = {
  value: string
  label: React.ReactNode
  disabled?: boolean
}

type ClassNames = {
  root?: string
  label?: string
  trigger?: string
  item?: string
  description?: string
  error?: string
}

type CommonSelectProps = {
  label?: string
  id?: string
  options: SelectOption[]
  placeholder?: string
  description?: string
  disabled?: boolean
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  startIcon?: React.ReactNode
  emptyMessage?: React.ReactNode
  classNames?: ClassNames
}

export type StandaloneSelectProps = CommonSelectProps & {
  value?: string
  onChange?: (value: string) => void
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type RHFSelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonSelectProps & {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: {
    invalid: boolean
    error?: FieldError
  }
}

export type SelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = StandaloneSelectProps | RHFSelectProps<TFieldValues, TName>
