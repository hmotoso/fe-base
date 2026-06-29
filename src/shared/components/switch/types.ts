import {
  FieldError,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'
import { ComponentProps } from 'react'
import { Switch as SwitchPrimitive } from '@/shared/components/ui/switch'

type ClassNames = {
  root?: string
  label?: string
  error?: string
}

type CommonSwitchProps = Omit<
  ComponentProps<typeof SwitchPrimitive>,
  'id' | 'checked' | 'onCheckedChange'
> & {
  label?: string
  id?: string
  classNames?: ClassNames
}

export type StandaloneSwitchProps = CommonSwitchProps & {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  invalid?: boolean
  error?: string
  field?: undefined
  fieldState?: undefined
}

export type RHFSwitchProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CommonSwitchProps & {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: {
    invalid: boolean
    error?: FieldError
  }
  invalid?: never
  error?: never
  checked?: never
  onCheckedChange?: never
}

export type SwitchProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = StandaloneSwitchProps | RHFSwitchProps<TFieldValues, TName>
