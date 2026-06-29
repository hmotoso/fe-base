import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import ptCommon from '@/locales/pt/common.json'
import esCommon from '@/locales/es/common.json'
import ptErrors from '@/locales/pt/errors.json'
import esErrors from '@/locales/es/errors.json'
import ptLogin from '@/locales/pt/login.json'
import esLogin from '@/locales/es/login.json'

const resources = {
  pt: {
    common: ptCommon,
    errors: ptErrors,
    login: ptLogin,
  },
  es: {
    common: esCommon,
    errors: esErrors,
    login: esLogin,
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'pt',
  fallbackLng: 'pt',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
