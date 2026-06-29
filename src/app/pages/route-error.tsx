import { isRouteErrorResponse, useRouteError, Link } from 'react-router'
import { ErrorFallback } from '@/shared/components/ui/error-fallback'

export default function RouteErrorPage() {
  const error = useRouteError()

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-muted-foreground text-6xl font-bold">404</h1>
        <p className="text-muted-foreground">Página não encontrada.</p>
        <Link to="/" className="text-sm underline underline-offset-4">
          Voltar para o início
        </Link>
      </div>
    )
  }

  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Erro desconhecido'

  return <ErrorFallback message={message} />
}
