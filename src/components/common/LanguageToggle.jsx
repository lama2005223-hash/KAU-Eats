import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function LanguageToggle({ withLabel = true }) {
  const { t } = useTranslation();
  const { lang, toggleLang } = useLanguage();
  const next = lang === 'ar' ? 'English' : 'العربية';
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm lang-toggle"
      onClick={toggleLang}
      aria-label={t('nav.switchLanguage', { language: next })}
      lang={lang === 'ar' ? 'en' : 'ar'}
    >
      <Languages size={18} aria-hidden="true" />
      {withLabel && <span>{lang === 'ar' ? 'EN' : 'ع'}</span>}
    </button>
  );
}
