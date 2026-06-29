import { Post, PostFormValues } from '../../post.types'

export type PostFormProps = {
  post?: Post | null
  isPending: boolean
  onSubmit: (values: PostFormValues) => void
  onCancel?: () => void
}
