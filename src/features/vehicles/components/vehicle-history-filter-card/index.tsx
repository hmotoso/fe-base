import { DatePickerRange, Input } from '@/shared/components'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import {
  EMPTY_VEHICLE_HISTORY_FILTERS,
  useVehicleHistoryFilters,
} from '../../hooks'
import { filtersToForm, formToFilters } from './adapters'
import { vehicleHistoryFilterSchema } from './schema'

export function VehicleHistoryFilterCard() {
  const { filters, applyFilters, clearFilters } = useVehicleHistoryFilters()

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm({
    resolver: zodResolver(vehicleHistoryFilterSchema),
    values: filtersToForm(filters),
  })

  function handleClear() {
    reset({
      eventType: EMPTY_VEHICLE_HISTORY_FILTERS.eventType,
      dateRange: undefined,
    })
    clearFilters()
  }

  return (
    <Card className="mb-6 w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold">Filtros</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Controller
            control={control}
            name="eventType"
            render={({ field, fieldState }) => (
              <Input
                id="eventType"
                label="Tipo de Evento"
                placeholder="Digite o tipo de evento"
                field={field}
                fieldState={fieldState}
              />
            )}
          />
          <Controller
            control={control}
            name="dateRange"
            render={({ field, fieldState }) => (
              <DatePickerRange
                id="dateRange"
                label="Período"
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
          <Button
            type="button"
            onClick={handleSubmit((values) => {
              applyFilters(formToFilters(values))
            })}
          >
            Pesquisar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
