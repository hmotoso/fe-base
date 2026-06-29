import { Post } from '../../post.types'

export type PostsTableProps = {
  items: Post[]
  isLoading: boolean
  page: number
  pageSize: number
  totalPages: number
  onEdit: (id: number) => void
  onDelete: (post: Post) => void
  onPageSizeChange: (pageSize: string) => void
  onPrevPage?: () => void
  onNextPage?: () => void
}

export type PostRow = {
  title: string
  body: string
  tags: string[]
  post: Post
}

export type BuildColumnsProps = {
  onEdit: (id: number) => void
  onDelete: (post: Post) => void
}
