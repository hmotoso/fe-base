import {
  FieldError,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'
import { DateRange } from 'react-day-picker'

type ClassNames = {
  root?: string
  label?: string
  trigger?: string
  description?: string
  error?: string
}

type CommonDatePickerRangeProps = {
  label?: string
  id?: string
  placeholder?: string
  description?: string
  disabled?: boolean
  classNames?: ClassNames
  numberOfMonths?: 1 | 2
}

export type StandaloneDatePickerRangeProps = CommonDatePickerRangeProps & {
  value?: DateRange | null
  onChange?: (value: DateRange | undefined) => void
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type RHFDatePickerRangeProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonDatePickerRangeProps & {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: {
    invalid: boolean
    error?: FieldError
  }
}

export type DatePickerRangeProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> =
  | StandaloneDatePickerRangeProps
  | RHFDatePickerRangeProps<TFieldValues, TName>
