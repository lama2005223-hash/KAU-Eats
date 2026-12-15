import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en.json';
import ar from '../locales/ar.json';
import { readLocalRaw, writeLocalRaw } from '../utils/storage.js';

const saved = readLocalRaw('lang', 'en');
const initial = saved === 'ar' ? 'ar' : 'en';

function applyDocumentLanguage(lng) {
  const html = document.documentElement;
  html.lang = lng;
  html.dir = lng === 'ar' ? 'rtl' : 'ltr';
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: initial,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
  returnNull: false,
});

applyDocumentLanguage(initial);
i18n.on('languageChanged', (lng) => {
  applyDocumentLanguage(lng);
  writeLocalRaw('lang', lng);
});

export default i18n;
