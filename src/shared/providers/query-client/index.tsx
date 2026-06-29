import { QueryClientProvider as TSQueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { queryClient } from './config'
import { ReactNode } from 'react'

export function QueryClientProvider({ children }: { children: ReactNode }) {
  return (
    <TSQueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV && <ReactQueryDevtools />}
    </TSQueryClientProvider>
  )
}
