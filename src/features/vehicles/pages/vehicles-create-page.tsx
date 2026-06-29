import { useNavigate } from 'react-router'
import { Card, CardContent } from '@/shared/components/ui'
import { VehicleForm } from '@/features/vehicles/components'
import { useCreateVehicle } from '@/features/vehicles/hooks'
import { formToCreateDto } from '@/features/vehicles/components/vehicle-form/adapters'
import { VehicleFormValues } from '@/features/vehicles/vehicle.types'

export function VehiclesCreatePage() {
  const navigate = useNavigate()
  const { mutate: createVehicle, isPending } = useCreateVehicle()

  function handleSubmit(values: VehicleFormValues) {
    createVehicle(formToCreateDto(values), {
      onSuccess: async () => {
        await navigate('/vehicles')
      },
    })
  }

  return (
    <div className="flex w-full flex-col gap-6 pb-6">
      <h1 className="text-2xl font-semibold">Novo Veículo</h1>
      <Card>
        <CardContent className="pt-6">
          <VehicleForm
            isPending={isPending}
            onSubmit={handleSubmit}
            onCancel={async () => {
              await navigate('/vehicles')
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
