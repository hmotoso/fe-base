import { useState, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/shared/hooks/use-auth'
import { createLoginSchema } from '@/features/auth/auth.schemas'
import type { LoginDTO } from '@/features/auth/auth.types'
import { Input } from '@/shared/components/input'
import { Button } from '@/shared/components/ui/button'
import { LanguageSwitcher } from '@/shared/components/language-switcher'

export default function LoginPage() {
  const { login } = useAuth()
  const { t } = useTranslation('login')
  const { t: tErrors } = useTranslation('errors')
  const [serverError, setServerError] = useState<string | null>(null)
  const loginSchema = useMemo(() => createLoginSchema(tErrors), [tErrors])

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginDTO>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(data: LoginDTO) {
    try {
      setServerError(null)
      await login(data)
    } catch {
      setServerError(t('errorInvalidCredentials'))
    }
  }

  return (
    <div className="bg-background flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm px-6">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <LanguageSwitcher />
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Input
                id="email"
                label={t('email')}
                type="email"
                field={field}
                fieldState={fieldState}
              />
            )}
          />
          <Controller
            name="password"
            control={control}
            render={({ field, fieldState }) => (
              <Input
                id="password"
                label={t('password')}
                type="password"
                field={field}
                fieldState={fieldState}
              />
            )}
          />
          {serverError && (
            <p className="text-destructive text-sm">{serverError}</p>
          )}
          <Button type="submit" className="mt-2" disabled={isSubmitting}>
            {isSubmitting ? t('submitting') : t('submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}
