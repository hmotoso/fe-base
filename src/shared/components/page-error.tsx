import { Button } from './ui/button'

type PageErrorProps = {
  message?: string
  onBack?: () => void
}

export function PageError({
  message = 'Erro ao carregar os dados.',
  onBack,
}: PageErrorProps) {
  return (
    <div className="flex w-full flex-col gap-4 p-6">
      <p className="text-destructive">{message}</p>
      {onBack && (
        <Button variant="outline" onClick={onBack} className="w-fit">
          Voltar
        </Button>
      )}
    </div>
  )
}
