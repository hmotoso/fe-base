import {
  CreateVehicleDTO,
  UpdateVehicleDTO,
  VehicleDetailResponse,
  VehicleFormValues,
} from '../../vehicle.types'

export function vehicleToForm(
  vehicle: VehicleDetailResponse | null | undefined,
): VehicleFormValues {
  return {
    chassi: vehicle?.chassi ?? '',
    brandId: vehicle?.brandId ?? '',
    gamaId: vehicle?.gamaId ?? '',
    modelId: vehicle?.modelId ?? '',
  }
}

export function formToCreateDto(values: VehicleFormValues): CreateVehicleDTO {
  return {
    chassi: values.chassi,
    brandId: values.brandId,
    gamaId: values.gamaId,
    modelId: values.modelId,
    registerType: 0,
  }
}

export function formToUpdateDto(values: VehicleFormValues): UpdateVehicleDTO {
  return {
    chassi: values.chassi,
    brandId: values.brandId,
    gamaId: values.gamaId,
    modelId: values.modelId,
  }
}
