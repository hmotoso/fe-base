import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { deletePost } from '../post.service'
import { postKeys } from '../post.keys'

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, number>({
    mutationFn: deletePost,
    onSuccess: () => {
      toast.success('Post excluído com sucesso')
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
  })
}
