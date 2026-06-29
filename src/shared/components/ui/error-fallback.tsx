import { FallbackProps } from 'react-error-boundary'

export function ReactErrorFallback({ error }: FallbackProps) {
  const message = error instanceof Error ? error.message : 'Erro desconhecido'
  return <ErrorFallback message={message} />
}

interface ErrorFallbackProps {
  message?: string
  onRetry?: () => void
}

export function ErrorFallback({
  message = 'Erro desconhecido',
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-destructive text-2xl font-semibold">
        Algo deu errado
      </h1>
      <p className="text-muted-foreground text-sm">{message}</p>
      <button
        className="text-sm underline underline-offset-4"
        onClick={
          onRetry ??
          (() => {
            window.location.reload()
          })
        }
      >
        Recarregar página
      </button>
    </div>
  )
}
