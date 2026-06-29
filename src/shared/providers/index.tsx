import { BrowserRouter } from 'react-router'
import { ErrorBoundary } from 'react-error-boundary'
import { AuthProvider } from '@/shared/contexts/auth-context'
import { ReactErrorFallback } from '@/shared/components/ui/error-fallback'
import { TooltipProvider } from '@/shared/components/ui/tooltip'
import { Toaster } from '@/shared/components/ui/sonner'
import { QueryClientProvider } from './query-client'
import { ThemeProvider } from './theme-provider'
import { ReactNode } from 'react'
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider>
      <ThemeProvider>
        <BrowserRouter>
          <NuqsAdapter>
            <AuthProvider>
              <TooltipProvider>
                <ErrorBoundary FallbackComponent={ReactErrorFallback}>
                  {children}
                </ErrorBoundary>
                <Toaster position="top-right" />
              </TooltipProvider>
            </AuthProvider>
          </NuqsAdapter>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
