import { useMemo } from 'react'
import { Combobox, Input } from '@/shared/components'
import { Button } from '@/shared/components/ui'
import { useBrands, useGamas, useVehicleModels } from '@/shared/hooks'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { createVehicleSchema } from '../../vehicle.schemas'
import { VehicleFormValues } from '../../vehicle.types'
import { toCatalogOptions } from '../../vehicle.utils'
import { vehicleToForm } from './adapters'
import { VehicleFormProps } from './types'

export function VehicleForm({
  vehicle,
  isPending,
  onSubmit,
  onCancel,
}: VehicleFormProps) {
  const { t } = useTranslation('errors')
  const vehicleSchema = useMemo(() => createVehicleSchema(t), [t])

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: vehicleToForm(vehicle),
  })

  const watchGamaId = useWatch({ control: form.control, name: 'gamaId' })

  const {
    data: brands = [],
    isLoading: loadingBrands,
    isError: errorBrands,
    refetch: refetchBrands,
  } = useBrands()
  const {
    data: gamas = [],
    isLoading: loadingGamas,
    isError: errorGamas,
    refetch: refetchGamas,
  } = useGamas()
  const {
    data: models = [],
    isLoading: loadingModels,
    isError: errorModels,
    refetch: refetchModels,
  } = useVehicleModels(watchGamaId ?? undefined)

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid max-w-4xl grid-cols-2 gap-4"
    >
      <Controller
        control={form.control}
        name="chassi"
        render={({ field, fieldState }) => (
          <div className="col-span-2">
            <Input
              id="chassi"
              label="Chassi"
              placeholder="17 caracteres"
              maxLength={17}
              field={field}
              fieldState={fieldState}
            />
          </div>
        )}
      />

      <Controller
        control={form.control}
        name="brandId"
        render={({ field, fieldState }) => (
          <Combobox
            id="brandId"
            label="Marca"
            placeholder="Buscar marca..."
            options={toCatalogOptions(brands)}
            isLoading={loadingBrands}
            isError={errorBrands}
            onRetry={async () => await refetchBrands()}
            field={field}
            fieldState={fieldState}
          />
        )}
      />

      <Controller
        control={form.control}
        name="gamaId"
        render={({ field, fieldState }) => (
          <Combobox
            id="gamaId"
            label="Gama"
            placeholder="Buscar gama..."
            options={toCatalogOptions(gamas)}
            isLoading={loadingGamas}
            isError={errorGamas}
            onRetry={async () => await refetchGamas()}
            field={{
              ...field,
              onChange: (v: string) => {
                field.onChange(v)
                form.resetField('modelId')
              },
            }}
            fieldState={fieldState}
          />
        )}
      />

      <Controller
        control={form.control}
        name="modelId"
        render={({ field, fieldState }) => (
          <div className="col-span-2">
            <Combobox
              id="modelId"
              label="Modelo"
              placeholder="Buscar modelo..."
              options={toCatalogOptions(models)}
              isLoading={loadingModels}
              isError={errorModels}
              onRetry={async () => await refetchModels()}
              field={field}
              fieldState={fieldState}
            />
          </div>
        )}
      />

      <div className="col-span-2 flex gap-3 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Salvando...' : 'Salvar'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}
