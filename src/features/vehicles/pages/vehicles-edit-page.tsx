import { useNavigate, useParams } from 'react-router'
import { Card, CardContent } from '@/shared/components/ui'
import { PageError, PageLoader } from '@/shared/components'
import { VehicleForm } from '@/features/vehicles/components'
import { useVehicle, useUpdateVehicle } from '@/features/vehicles/hooks'
import { formToUpdateDto } from '@/features/vehicles/components/vehicle-form/adapters'
import { VehicleFormValues } from '@/features/vehicles/vehicle.types'

export function VehiclesEditPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: vehicle, isLoading, isError } = useVehicle(id)
  const { mutate: updateVehicle, isPending } = useUpdateVehicle()

  if (isLoading) return <PageLoader />

  if (isError || !vehicle)
    return (
      <PageError
        onBack={async () => {
          await navigate('/vehicles')
        }}
      />
    )

  function handleSubmit(values: VehicleFormValues) {
    updateVehicle(
      { id, data: formToUpdateDto(values) },
      {
        onSuccess: async () => {
          await navigate('/vehicles')
        },
      },
    )
  }

  return (
    <div className="flex w-full flex-col gap-6 pb-6">
      <h1 className="text-2xl font-semibold">Editar — {vehicle.chassi}</h1>
      <Card>
        <CardContent className="pt-6">
          <VehicleForm
            vehicle={vehicle}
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
