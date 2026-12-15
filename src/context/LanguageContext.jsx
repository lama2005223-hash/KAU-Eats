import { createContext, useCallback, useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const LanguageContext = createContext(null);

/** Thin wrapper over i18next exposing the current language, direction and a toggle. */
export function LanguageProvider({ children }) {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const setLang = useCallback((l) => i18n.changeLanguage(l), [i18n]);
  const toggleLang = useCallback(() => i18n.changeLanguage(lang === 'ar' ? 'en' : 'ar'), [i18n, lang]);
  const value = useMemo(
    () => ({ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', isRtl: lang === 'ar', setLang, toggleLang }),
    [lang, setLang, toggleLang],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
