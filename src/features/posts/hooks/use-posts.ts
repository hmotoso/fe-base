import { useQuery } from '@tanstack/react-query'
import { getPosts } from '../post.service'
import { GetPostsParams } from '../post.types'
import { postKeys } from '../post.keys'

export function usePosts(params: GetPostsParams) {
  return useQuery({
    queryKey: postKeys.list(params),
    queryFn: async () => await getPosts(params),
  })
}
