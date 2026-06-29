import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  VehicleFilterCard,
  VehiclesTable,
} from '@/features/vehicles/components'
import { VehicleDeleteDialog } from '@/features/vehicles/components/vehicles-table/components/vehicle-delete-dialog'
import {
  useVehicleFilters,
  useVehicles,
  useExportVehicles,
} from '@/features/vehicles/hooks'
import { Vehicle } from '@/features/vehicles/vehicle.types'

export function VehiclesListPage() {
  const navigate = useNavigate()
  const { filters, setPage, setPageSize } = useVehicleFilters()

  const { data, isLoading } = useVehicles(filters)
  const { mutate: exportVehicles, isPending: isExporting } =
    useExportVehicles(filters)

  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="px-1 text-2xl font-semibold">Veículos</h1>

      <VehicleFilterCard
        onNavigateToCreate={async () => {
          await navigate('/vehicles/create')
        }}
        onExport={() => {
          exportVehicles()
        }}
        isExporting={isExporting}
      />

      <VehiclesTable
        items={data?.items ?? []}
        isLoading={isLoading}
        page={filters.pageNumber}
        pageSize={filters.pageSize}
        totalPages={data?.totalPages ?? 1}
        onUpdate={async (id) => {
          await navigate(`/vehicles/${id}`)
        }}
        onDelete={setVehicleToDelete}
        onViewHistory={async (id) => {
          await navigate(`/vehicles/${id}/history`)
        }}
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

      <VehicleDeleteDialog
        vehicle={vehicleToDelete}
        onClose={() => {
          setVehicleToDelete(null)
        }}
      />
    </div>
  )
}
