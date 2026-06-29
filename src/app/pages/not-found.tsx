import { Link } from 'react-router'

export default function NotFound() {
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
