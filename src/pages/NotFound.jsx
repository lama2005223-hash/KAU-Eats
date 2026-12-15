import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  const { t } = useTranslation();
  useDocumentTitle(t('notFound.title'));
  return (
    <div className="container page not-found">
      <span className="nf-code" aria-hidden="true">404</span>
      <Compass size={40} aria-hidden="true" className="nf-icon" />
      <h1 className="page-title">{t('notFound.title')}</h1>
      <p className="page-sub">{t('notFound.message')}</p>
      <div className="btn-row center">
        <Link to="/" className="btn btn-primary">{t('notFound.home')}</Link>
        <Link to="/explore" className="btn btn-outline">{t('home.exploreCta')}</Link>
      </div>
    </div>
  );
}
