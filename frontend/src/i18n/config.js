import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import resourcesToBackend from 'i18next-resources-to-backend';

// Each language is its own chunk: visitors download only the one they use.
const loadLocale = resourcesToBackend((language) => import(`./locales/${language}.json`));

i18n
  .use(LanguageDetector)
  .use(loadLocale)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr', 'he'],
    load: 'languageOnly',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      // detector ids are case-sensitive: 'querystring' (not 'queryString') enables ?lng=he
      order: ['querystring', 'localStorage', 'cookie', 'navigator', 'htmlTag'],
      caches: ['localStorage', 'cookie'],
    },
  });

i18n.on('languageChanged', (lng) => {
  document.documentElement.dir = lng === 'he' ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
});

export default i18n;
