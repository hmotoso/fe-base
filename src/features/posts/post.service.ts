import { buildQueryParams } from '@/shared/utils/query-params'
import { api } from '@/shared/libs/axios'
import { PaginatedResponse } from '@/shared/types'
import {
  CreatePostDTO,
  GetPostsParams,
  Post,
  UpdatePostParams,
} from './post.types'

export async function getPosts(
  params: GetPostsParams,
): Promise<PaginatedResponse<Post>> {
  const query = buildQueryParams(params)
  const response = await api.get<{
    posts: Post[]
    total: number
    skip: number
    limit: number
  }>(`/posts/search?${query}`)
  return {
    data: response.data.posts,
    total: response.data.total,
    skip: response.data.skip,
    limit: response.data.limit,
  }
}

export async function getPostById(id: number): Promise<Post> {
  const response = await api.get<Post>(`/posts/${id}`)
  return response.data
}

export async function createPost(dto: CreatePostDTO): Promise<Post> {
  const response = await api.post<Post>('/posts/add', dto)
  return response.data
}

export async function updatePost({ id, dto }: UpdatePostParams): Promise<void> {
  await api.put(`/posts/${id}`, dto)
}

export async function deletePost(id: number): Promise<void> {
  await api.delete(`/posts/${id}`)
}
