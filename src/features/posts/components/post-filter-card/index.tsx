import { Controller, useForm } from 'react-hook-form'
import { Plus } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui'
import { Input, Combobox } from '@/shared/components'
import {
  usePostFilters,
  EMPTY_POST_FILTERS,
} from '../../hooks/use-post-filters'
import { PostFilterCardProps } from './types'

const USER_OPTIONS = [
  { value: '1', label: 'Terry Medhurst' },
  { value: '2', label: 'Sheldon Quigley' },
  { value: '3', label: 'Terrill Hills' },
  { value: '4', label: 'Miles Cummerata' },
  { value: '5', label: 'Mavis Schultz' },
]

const TAG_OPTIONS = [
  { value: 'history', label: 'History' },
  { value: 'american', label: 'American' },
  { value: 'crime', label: 'Crime' },
  { value: 'fiction', label: 'Fiction' },
  { value: 'french', label: 'French' },
  { value: 'magical', label: 'Magical' },
  { value: 'mystery', label: 'Mystery' },
  { value: 'love', label: 'Love' },
  { value: 'classic', label: 'Classic' },
  { value: 'english', label: 'English' },
]

export function PostFilterCard({ onNavigateToCreate }: PostFilterCardProps) {
  const { filters, applyFilters, clearFilters } = usePostFilters()
  const { page: _page, limit: _limit, ...filterState } = filters

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm({
    values: filterState,
    resetOptions: {
      keepDirty: true,
    },
  })

  function handleClear() {
    reset(EMPTY_POST_FILTERS, { keepDirty: false })
    clearFilters()
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold">Filtros</CardTitle>
        {onNavigateToCreate && (
          <Button onClick={onNavigateToCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Post
          </Button>
        )}
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Controller
            control={control}
            name="q"
            render={({ field, fieldState }) => (
              <Input
                id="q"
                label="Buscar"
                placeholder="Título ou conteúdo..."
                field={field}
                fieldState={fieldState}
              />
            )}
          />

          <Controller
            control={control}
            name="userId"
            render={({ field, fieldState }) => (
              <Combobox
                id="userId"
                label="Autor"
                placeholder="Selecione um autor..."
                options={USER_OPTIONS}
                field={field}
                fieldState={fieldState}
              />
            )}
          />

          {/* Multi-select: bridge Controller → standalone multi mode */}
          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <Combobox
                id="tags"
                label="Tags"
                placeholder="Selecione tags..."
                multiple
                options={TAG_OPTIONS}
                value={field.value}
                onChange={field.onChange}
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
