import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { updatePost } from '../post.service'
import { postKeys } from '../post.keys'

export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updatePost,
    onSuccess: (_, { id }) => {
      toast.success('Post atualizado com sucesso')
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: postKeys.detail(id) })
    },
  })
}
