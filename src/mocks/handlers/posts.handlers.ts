import { http, HttpResponse } from 'msw'
import { Post } from '@/features/posts/post.types'
import { MOCK_POSTS } from '../data/posts.data'

const BASE = import.meta.env.VITE_API_BASE_URL

let posts: Post[] = [...MOCK_POSTS]
let nextId = posts.length + 1

export const postsHandlers = [
  http.get(`${BASE}/posts/search`, ({ request }) => {
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.toLowerCase() ?? ''
    const userId = url.searchParams.get('userId') ?? ''
    const tagsParam = url.searchParams.get('tags') ?? ''
    const tags = tagsParam ? tagsParam.split(',') : []
    const limit = Number(url.searchParams.get('limit')) || 10
    const skip = Number(url.searchParams.get('skip')) || 0

    let filtered = [...posts]

    if (q)
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q),
      )

    if (userId) filtered = filtered.filter((p) => String(p.userId) === userId)

    if (tags.length > 0)
      filtered = filtered.filter((p) =>
        tags.every((tag) => p.tags.includes(tag)),
      )

    const paginated = filtered.slice(skip, skip + limit)

    return HttpResponse.json({
      posts: paginated,
      total: filtered.length,
      skip,
      limit,
    })
  }),

  http.get(`${BASE}/posts/:id`, ({ params }) => {
    const post = posts.find((p) => p.id === Number(params.id))
    if (!post)
      return HttpResponse.json({ message: 'Post not found' }, { status: 404 })
    return HttpResponse.json(post)
  }),

  http.post(`${BASE}/posts/add`, async ({ request }) => {
    const body = (await request.json()) as Omit<
      Post,
      'id' | 'reactions' | 'views'
    >
    const newPost: Post = {
      ...body,
      id: nextId++,
      reactions: { likes: 0, dislikes: 0 },
      views: 0,
    }
    posts = [newPost, ...posts]
    return HttpResponse.json(newPost, { status: 201 })
  }),

  http.put(`${BASE}/posts/:id`, async ({ params, request }) => {
    const body = (await request.json()) as {
      title: string
      body: string
      tags: string[]
    }
    const index = posts.findIndex((p) => p.id === Number(params.id))
    if (index === -1)
      return HttpResponse.json({ message: 'Post not found' }, { status: 404 })

    posts[index] = { ...posts[index], ...body }
    return HttpResponse.json(posts[index])
  }),

  http.delete(`${BASE}/posts/:id`, ({ params }) => {
    const index = posts.findIndex((p) => p.id === Number(params.id))
    if (index === -1)
      return HttpResponse.json({ message: 'Post not found' }, { status: 404 })

    posts = posts.filter((p) => p.id !== Number(params.id))
    return new HttpResponse(null, { status: 204 })
  }),
]
