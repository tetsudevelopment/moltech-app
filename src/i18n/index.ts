import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import authEnUS from './locales/en-US/auth.json';
import commonEnUS from './locales/en-US/common.json';
import authEsCO from './locales/es-CO/auth.json';
import commonEsCO from './locales/es-CO/common.json';

export const DEFAULT_LANGUAGE = 'es-CO';
export const FALLBACK_LANGUAGE = 'es-CO';
export const DEFAULT_NAMESPACE = 'common';

export const resources = {
  'es-CO': {
    common: commonEsCO,
    auth: authEsCO,
  },
  'en-US': {
    common: commonEnUS,
    auth: authEnUS,
  },
} as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: FALLBACK_LANGUAGE,
  defaultNS: DEFAULT_NAMESPACE,
  ns: ['common', 'auth'],
  // RN does not need HTML escaping (we never inject t() into innerHTML).
  interpolation: { escapeValue: false },
  // react-i18next v17 + i18next v26 are JSON-v4 by default; setting
  // explicitly so plural/context behavior is locked even if defaults shift.
  compatibilityJSON: 'v4',
  // No Suspense fallback — resources are loaded synchronously above, so
  // Trans/useTranslation never have to wait.
  react: { useSuspense: false },
});

export default i18n;
