import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Textarea, Select, Input } from '@/shared/components'
import { Button } from '@/shared/components/ui/button'
import { createPostSchema } from '../../post.schemas'
import { PostFormValues } from '../../post.types'
import { postToForm } from './adapters'
import { PostFormProps } from './types'

const USER_OPTIONS = [
  { value: '1', label: 'Terry Medhurst' },
  { value: '2', label: 'Sheldon Quigley' },
  { value: '3', label: 'Terrill Hills' },
  { value: '4', label: 'Miles Cummerata' },
  { value: '5', label: 'Mavis Schultz' },
]

export function PostForm({
  post,
  onSubmit,
  isPending,
  onCancel,
}: PostFormProps) {
  const isEdit = !!post
  const { t } = useTranslation('errors')
  const postSchema = useMemo(() => createPostSchema(t), [t])

  const { control, handleSubmit } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: postToForm(post),
  })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
      noValidate
    >
      <Controller
        name="title"
        control={control}
        render={({ field, fieldState }) => (
          <Input
            id="title"
            label="Título"
            placeholder="Título do post"
            field={field}
            fieldState={fieldState}
          />
        )}
      />

      {!isEdit && (
        <Controller
          name="userId"
          control={control}
          render={({ field, fieldState }) => (
            <Select
              id="userId"
              label="Autor"
              placeholder="Selecione um autor"
              options={USER_OPTIONS}
              field={field}
              fieldState={fieldState}
            />
          )}
        />
      )}

      <Controller
        name="body"
        control={control}
        render={({ field, fieldState }) => (
          <Textarea
            id="body"
            label="Conteúdo"
            placeholder="Escreva o conteúdo do post..."
            maxLength={500}
            field={field}
            fieldState={fieldState}
          />
        )}
      />

      <Controller
        name="tags"
        control={control}
        render={({ field, fieldState }) => (
          <Input
            id="tags"
            label="Tags"
            placeholder="react, typescript, frontend"
            field={field}
            fieldState={fieldState}
          />
        )}
      />

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending
            ? 'Salvando...'
            : isEdit
              ? 'Salvar alterações'
              : 'Criar post'}
        </Button>
      </div>
    </form>
  )
}
