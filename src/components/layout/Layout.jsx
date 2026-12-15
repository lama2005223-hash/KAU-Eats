import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { LoadingSpinner } from '../common/States.jsx';
import { useData } from '../../context/DataContext.jsx';

/** Restores scroll on navigation and honours #hash anchors (e.g. #menu, #product-id). */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 120);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}

export function PreviewBanner() {
  const { t } = useTranslation();
  const { previewMode, places } = useData();
  const demo = previewMode || places.some((p) => p.isDemo);
  if (!demo) return null;
  return (
    <div className="preview-banner" role="note">
      <Info size={16} aria-hidden="true" />
      <span>{previewMode ? t('demo.previewBanner') : t('demo.dataBanner')}</span>
    </div>
  );
}

export default function Layout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="skip-link">
        {t('nav.skip')}
      </a>
      <ScrollManager />
      <PreviewBanner />
      <Navbar />
      <main id="main" tabIndex={-1} className="page-enter" key={pathname}>
        <Suspense fallback={<LoadingSpinner />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
