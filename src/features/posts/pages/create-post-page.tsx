import { useNavigate } from 'react-router'
import { Card, CardContent } from '@/shared/components/ui'
import { PostForm } from '@/features/posts/components'
import { useCreatePost } from '@/features/posts/hooks'
import { formToCreateDto } from '@/features/posts/components/post-form/adapters'
import { PostFormValues } from '@/features/posts/post.types'

export function CreatePostPage() {
  const navigate = useNavigate()
  const { mutate: createPost, isPending } = useCreatePost()

  function handleSubmit(values: PostFormValues) {
    createPost(formToCreateDto(values), {
      onSuccess: async () => {
        await navigate('/posts')
      },
    })
  }

  return (
    <div className="flex w-full flex-col gap-6 pb-6">
      <h1 className="text-2xl font-semibold">Novo Post</h1>
      <Card>
        <CardContent className="pt-6">
          <PostForm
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
