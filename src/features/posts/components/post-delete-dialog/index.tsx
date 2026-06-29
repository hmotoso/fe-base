import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui'
import { useDeletePost } from '../../hooks/use-delete-post'
import { Post } from '../../post.types'

type PostDeleteDialogProps = {
  post: Post | null
  onClose: () => void
}

export function PostDeleteDialog({ post, onClose }: PostDeleteDialogProps) {
  const { mutate: deletePost, isPending } = useDeletePost()

  if (!post) return null
  const { id } = post

  function handleConfirm() {
    deletePost(id, { onSuccess: onClose, onError: onClose })
  }

  return (
    <AlertDialog open={!!post} onOpenChange={() => onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o post{' '}
            <strong>"{post.title}"</strong>? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={isPending}
            onClick={handleConfirm}
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
