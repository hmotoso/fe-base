import { useQuery } from '@tanstack/react-query'
import { postKeys } from '../post.keys'
import { getPostById } from '../post.service'

export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: async () => await getPostById(id),
    enabled: !!id,
  })
}
