import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/globals.css'
import '@/shared/libs/i18n'
import { Providers } from '@/shared/providers'
import Routes from './app/routes'

async function prepare() {
  if (import.meta.env.VITE_MOCK_API === 'true') {
    const { worker } = await import('./mocks/browser')
    return await worker.start({ onUnhandledRequest: 'bypass' })
  }
}

prepare().then(() => {
  const root = document.getElementById('root')
  if (!root) throw new Error('Root element not found')
  createRoot(root).render(
    <StrictMode>
      <Providers>
        <Routes />
      </Providers>
    </StrictMode>,
  )
})
