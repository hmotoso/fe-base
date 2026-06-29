import z from 'zod'
import { createPostSchema } from './post.schemas'

// ── Domain entities ──────────────────────────────────────────────────────

export type Post = {
  userId: number
  id: number
  title: string
  body: string
  tags: string[]
  reactions: { likes: number; dislikes: number }
  views: number
}

// ── Params (query string — reads) ────────────────────────────────────────

export type GetPostsParams = {
  q?: string
  userId?: string
  tags?: string[]
  limit?: number
  skip?: number
}

// ── DTOs (write body) ────────────────────────────────────────────────────

export type CreatePostDTO = {
  title: string
  body: string
  userId: number
  tags: string[]
}

export type UpdatePostDTO = {
  title: string
  body: string
  tags: string[]
}

export type UpdatePostParams = {
  id: number
  dto: UpdatePostDTO
}

// ── Form values ──────────────────────────────────────────────────────────

export type PostFormValues = z.infer<ReturnType<typeof createPostSchema>>
