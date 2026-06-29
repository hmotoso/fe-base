import { Route } from 'react-router'
import { CreatePostPage, PostsListPage, PostsEditPage } from './pages'

export const postsRoutes = (
  <>
    <Route path="/posts" element={<PostsListPage />} />
    <Route path="/posts/create" element={<CreatePostPage />} />
    <Route path="/posts/:id" element={<PostsEditPage />} />
  </>
)
