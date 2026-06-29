import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'

const LANGUAGES = [
  { code: 'pt', label: 'PT' },
  { code: 'es', label: 'ES' },
] as const

export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  return (
    <div className="flex gap-1">
      {LANGUAGES.map(({ code, label }) => (
        <Button
          key={code}
          variant={i18n.language === code ? 'default' : 'ghost'}
          size="sm"
          onClick={async () => await i18n.changeLanguage(code)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
