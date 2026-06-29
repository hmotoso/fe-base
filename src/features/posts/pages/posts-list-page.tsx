import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  PostFilterCard,
  PostsTable,
  PostDeleteDialog,
} from '@/features/posts/components'
import { usePostFilters, usePosts } from '@/features/posts/hooks'
import { Post } from '@/features/posts/post.types'

export function PostsListPage() {
  const navigate = useNavigate()
  const { filters, setPage, setPageSize } = usePostFilters()

  const { data, isLoading } = usePosts({
    q: filters.q || undefined,
    userId: filters.userId || undefined,
    tags: filters.tags.length > 0 ? filters.tags : undefined,
    limit: filters.limit,
    skip: (filters.page - 1) * filters.limit,
  })

  const totalPages = data ? Math.ceil(data.total / filters.limit) : 1

  const [postToDelete, setPostToDelete] = useState<Post | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="px-1 text-2xl font-semibold">Posts</h1>

      <PostFilterCard
        onNavigateToCreate={async () => {
          await navigate('/posts/create')
        }}
      />

      <PostsTable
        items={data?.data ?? []}
        isLoading={isLoading}
        page={filters.page}
        pageSize={filters.limit}
        totalPages={totalPages}
        onEdit={async (id) => {
          await navigate(`/posts/${id}`)
        }}
        onDelete={setPostToDelete}
        onPageSizeChange={(v) => {
          setPageSize(Number(v))
        }}
        onPrevPage={() => {
          setPage(filters.page - 1)
        }}
        onNextPage={() => {
          setPage(filters.page + 1)
        }}
      />

      <PostDeleteDialog
        post={postToDelete}
        onClose={() => {
          setPostToDelete(null)
        }}
      />
    </div>
  )
}
