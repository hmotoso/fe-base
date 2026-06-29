import 'i18next'
import type ptCommon from '@/locales/pt/common.json'
import type ptErrors from '@/locales/pt/errors.json'
import type ptLogin from '@/locales/pt/login.json'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: {
      common: typeof ptCommon
      errors: typeof ptErrors
      login: typeof ptLogin
    }
  }
}
