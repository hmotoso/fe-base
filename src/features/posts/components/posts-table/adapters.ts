import { Post } from '../../post.types'
import { PostRow } from './types'

export function postToRow(post: Post): PostRow {
  return {
    title: post.title,
    body: post.body,
    tags: post.tags ?? [],
    post,
  }
}

export function postsToRows(posts: Post[]): PostRow[] {
  return posts.map(postToRow)
}
