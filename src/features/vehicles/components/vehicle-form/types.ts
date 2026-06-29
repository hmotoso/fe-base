import { VehicleDetailResponse, VehicleFormValues } from '../../vehicle.types'

export type VehicleFormProps = {
  vehicle?: VehicleDetailResponse | null
  isPending: boolean
  onSubmit: (values: VehicleFormValues) => void
  onCancel?: () => void
}
