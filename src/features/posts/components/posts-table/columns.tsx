import { ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2 } from 'lucide-react'
import { TableActionButton } from '@/shared/components/ui'
import { BuildColumnsProps, PostRow } from './types'

export function buildColumns({
  onEdit,
  onDelete,
}: BuildColumnsProps): Array<ColumnDef<PostRow>> {
  return [
    {
      accessorKey: 'title',
      header: 'Título',
      size: 250,
      cell: ({ row }) => <p className="font-medium">{row.original.title}</p>,
    },
    {
      accessorKey: 'body',
      header: 'Conteúdo',
      cell: ({ row }) => (
        <p className="text-muted-foreground line-clamp-2 text-sm">
          {row.original.body}
        </p>
      ),
    },
    {
      accessorKey: 'tags',
      header: 'Tags',
      size: 220,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.tags.map((tag) => (
            <span
              key={tag}
              className="bg-muted rounded-full px-2 py-0.5 text-xs"
            >
              {tag}
            </span>
          ))}
        </div>
      ),
    },
    {
      id: 'actions',
      size: 80,
      header: () => <div className="text-center">Ações</div>,
      cell: ({ row }) => {
        const { post } = row.original
        return (
          <div className="flex items-center justify-center gap-1">
            <TableActionButton
              icon={Pencil}
              title="Editar"
              onClick={() => {
                onEdit(post.id)
              }}
            />
            <TableActionButton
              icon={Trash2}
              title="Excluir"
              onClick={() => {
                onDelete(post)
              }}
              variant="destructive"
            />
          </div>
        )
      },
    },
  ]
}
