import { Spinner } from './ui/spinner'

export function PageLoader() {
  return (
    <div className="flex w-full items-center justify-center p-12">
      <Spinner size="lg" />
    </div>
  )
}
