import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, History } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  VehicleHistoryFilterCard,
  VehicleHistoryTable,
} from '@/features/vehicles/components'
import {
  useVehicleHistory,
  useVehicleHistoryFilters,
} from '@/features/vehicles/hooks'

export function VehiclesHistoryPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { filters, setPage, setPageSize } = useVehicleHistoryFilters()

  const { data, isLoading } = useVehicleHistory({
    vehicleId: id,
    ...filters,
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4 px-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={async () => {
            await navigate(-1)
          }}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <History className="text-primary h-5 w-5" />
          <h1 className="text-2xl font-semibold">Histórico do Veículo</h1>
        </div>
      </div>

      <VehicleHistoryFilterCard />

      <VehicleHistoryTable
        items={data?.items ?? []}
        isLoading={isLoading}
        page={filters.pageNumber}
        pageSize={filters.pageSize}
        totalPages={data?.totalPages ?? 1}
        onPageSizeChange={(v) => {
          setPageSize(Number(v))
        }}
        onPrevPage={() => {
          setPage(filters.pageNumber - 1)
        }}
        onNextPage={() => {
          setPage(filters.pageNumber + 1)
        }}
      />
    </div>
  )
}
