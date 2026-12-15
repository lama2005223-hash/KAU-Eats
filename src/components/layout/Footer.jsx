import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Logo from '../common/Logo.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function Footer() {
  const { t } = useTranslation();
  const { lang, setLang } = useLanguage();
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo size={36} />
          <p>{t('footer.description')}</p>
          <p className="footer-tagline">{t('brand.supportingTagline')}</p>
        </div>
        <nav aria-label={t('footer.navigation')}>
          <h2 className="footer-heading">{t('footer.explore')}</h2>
          <ul>
            <li><Link to="/">{t('nav.home')}</Link></li>
            <li><Link to="/explore">{t('nav.explore')}</Link></li>
            <li><Link to="/compare">{t('nav.compare')}</Link></li>
            <li><Link to="/favorites">{t('nav.favorites')}</Link></li>
            <li><Link to="/suggest-update">{t('nav.suggestUpdate')}</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="footer-heading">{t('footer.contact')}</h2>
          <p className="with-icon">
            <Mail size={16} aria-hidden="true" />
            {/* Placeholder — replace with the team's contact address. */}
            <span>{t('footer.contactPlaceholder')}</span>
          </p>
          <h2 className="footer-heading">{t('footer.language')}</h2>
          <div className="footer-langs">
            <button type="button" className={`pill ${lang === 'en' ? 'is-active' : ''}`} aria-pressed={lang === 'en'} onClick={() => setLang('en')} lang="en">
              English
            </button>
            <button type="button" className={`pill ${lang === 'ar' ? 'is-active' : ''}`} aria-pressed={lang === 'ar'} onClick={() => setLang('ar')} lang="ar">
              العربية
            </button>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>{t('footer.independent')}</p>
        <p>{t('footer.attribution')}</p>
        <p>{t('footer.copyright', { year })}</p>
      </div>
    </footer>
  );
}
