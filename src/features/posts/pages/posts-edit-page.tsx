import { useNavigate, useParams } from 'react-router'
import { Card, CardContent } from '@/shared/components/ui'
import { PageError, PageLoader } from '@/shared/components'
import { PostForm } from '@/features/posts/components'
import { usePost, useUpdatePost } from '@/features/posts/hooks'
import { formToUpdateDto } from '@/features/posts/components/post-form/adapters'
import { PostFormValues } from '@/features/posts/post.types'

export function PostsEditPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: post, isLoading, isError } = usePost(Number(id))
  const { mutate: updatePost, isPending } = useUpdatePost()

  if (isLoading) return <PageLoader />

  if (isError || !post)
    return (
      <PageError
        onBack={async () => {
          await navigate('/posts')
        }}
      />
    )

  function handleSubmit(values: PostFormValues) {
    updatePost(
      { id: Number(id), dto: formToUpdateDto(values) },
      {
        onSuccess: async () => {
          await navigate('/posts')
        },
      },
    )
  }

  return (
    <div className="flex w-full flex-col gap-6 pb-6">
      <h1 className="text-2xl font-semibold">Editar — {post.title}</h1>
      <Card>
        <CardContent className="pt-6">
          <PostForm
            post={post}
            isPending={isPending}
            onSubmit={handleSubmit}
            onCancel={async () => {
              await navigate('/posts')
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
