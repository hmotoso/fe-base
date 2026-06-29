import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createPost } from '../post.service'
import { postKeys } from '../post.keys'

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      toast.success('Post criado com sucesso')
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
  })
}
