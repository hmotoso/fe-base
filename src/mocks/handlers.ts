import { authHandlers } from './handlers/auth.handlers'
import { catalogHandlers } from './handlers/catalog.handlers'
import { postsHandlers } from './handlers/posts.handlers'
import { vehiclesHandlers } from './handlers/vehicles.handlers'

export const handlers = [
  ...authHandlers,
  ...catalogHandlers,
  ...postsHandlers,
  ...vehiclesHandlers,
]
