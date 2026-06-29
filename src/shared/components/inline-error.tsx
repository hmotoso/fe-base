type InlineErrorProps = {
  message?: string
}

export function InlineError({
  message = 'Erro ao carregar os dados.',
}: InlineErrorProps) {
  return <p className="text-destructive text-sm">{message}</p>
}
