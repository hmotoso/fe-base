import { useForm, Controller, useWatch } from 'react-hook-form'
import { Download, Plus } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui'
import { Input, Select, Combobox } from '@/shared/components'
import { useBrands, useGamas, useVehicleModels } from '@/shared/hooks'
import { REGISTER_TYPE_OPTIONS } from '../../vehicle.schemas'
import {
  useVehicleFilters,
  EMPTY_VEHICLE_FILTERS,
} from '../../hooks/use-vehicle-filters'
import { toCatalogOptions } from '../../vehicle.utils'
import { VehicleFilterCardProps } from './types'

export function VehicleFilterCard({
  onNavigateToCreate,
  onExport,
  isExporting,
}: VehicleFilterCardProps) {
  const { filters, applyFilters, clearFilters } = useVehicleFilters()
  const {
    pageNumber: _pageNumber,
    pageSize: _pageSize,
    ...filterState
  } = filters

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm({
    values: filterState,
    resetOptions: { keepDirty: true },
  })

  const watchGamaId = useWatch({ control, name: 'gamaId' })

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
  } = useVehicleModels(watchGamaId || undefined)

  function handleClear() {
    reset(EMPTY_VEHICLE_FILTERS, { keepDirty: false })
    clearFilters()
  }

  return (
    <Card className="mb-6 w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold">Filtros</CardTitle>
        <div className="flex gap-2">
          {onExport && (
            <Button variant="outline" onClick={onExport} disabled={isExporting}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          )}
          {onNavigateToCreate && (
            <Button onClick={onNavigateToCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Veículo
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Controller
            control={control}
            name="chassi"
            render={({ field, fieldState }) => (
              <Input
                id="chassi"
                label="Chassi"
                placeholder="Digite o chassi"
                field={field}
                fieldState={fieldState}
              />
            )}
          />

          <Controller
            control={control}
            name="brandId"
            render={({ field, fieldState }) => (
              <Combobox
                id="brandId"
                label="Marca"
                placeholder="Buscar marca..."
                options={toCatalogOptions(brands)}
                field={field}
                fieldState={fieldState}
                isLoading={loadingBrands}
                isError={errorBrands}
                onRetry={async () => await refetchBrands()}
              />
            )}
          />

          <Controller
            control={control}
            name="gamaId"
            render={({ field, fieldState }) => (
              <Combobox
                id="gamaId"
                label="Gama"
                placeholder="Buscar gama..."
                options={toCatalogOptions(gamas)}
                field={field}
                fieldState={fieldState}
                isLoading={loadingGamas}
                isError={errorGamas}
                onRetry={async () => await refetchGamas()}
              />
            )}
          />

          <Controller
            control={control}
            name="modelId"
            render={({ field, fieldState }) => (
              <Combobox
                id="modelId"
                label="Modelo"
                placeholder="Buscar modelo..."
                options={toCatalogOptions(models)}
                field={field}
                fieldState={fieldState}
                isLoading={loadingModels}
                isError={errorModels}
                onRetry={async () => await refetchModels()}
              />
            )}
          />

          <Controller
            control={control}
            name="registerType"
            render={({ field, fieldState }) => (
              <Select
                id="registerType"
                label="Tipo de Registro"
                placeholder="Selecione"
                options={REGISTER_TYPE_OPTIONS.map((o) => ({
                  value: o.value,
                  label: o.label,
                }))}
                field={field}
                fieldState={fieldState}
              />
            )}
          />
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClear}
            disabled={!isDirty}
          >
            Limpar filtros
          </Button>
          <Button type="button" onClick={handleSubmit(applyFilters)}>
            Pesquisar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
