import {
  CreatePostDTO,
  Post,
  PostFormValues,
  UpdatePostDTO,
} from '../../post.types'
import { tagsToString } from '../../post.utils'

export function postToForm(post: Post | null | undefined): PostFormValues {
  return {
    title: post?.title ?? '',
    body: post?.body ?? '',
    userId: post?.userId ?? 0,
    tags: post?.tags ? tagsToString(post.tags) : '',
  }
}

export function formToCreateDto(values: PostFormValues): CreatePostDTO {
  return {
    title: values.title,
    body: values.body,
    userId: values.userId,
    tags: values.tags
      ? values.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  }
}

export function formToUpdateDto(values: PostFormValues): UpdatePostDTO {
  return {
    title: values.title,
    body: values.body,
    tags: values.tags
      ? values.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  }
}
