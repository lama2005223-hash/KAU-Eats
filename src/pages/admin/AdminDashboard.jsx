import { Link } from 'react-router-dom';
import { Store, CupSoda, Users, MessageSquare, MessageSquareWarning, CalendarClock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from './AdminLayout.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate, loc, toDate } from '../../utils/format.js';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { places, products, users, reviews, suggestions } = useAdmin();

  const activePlaces = places.filter((p) => !p.isArchived);
  const stats = [
    { label: t('admin.stats.places'), value: activePlaces.length, sub: t('admin.stats.published', { count: activePlaces.filter((p) => p.isPublished).length }), icon: Store, to: '/admin/places' },
    { label: t('admin.stats.products'), value: products.filter((p) => !p.isArchived).length, sub: t('admin.stats.published', { count: products.filter((p) => p.isPublished).length }), icon: CupSoda, to: '/admin/menus' },
    { label: t('admin.stats.users'), value: users.length, icon: Users, to: '/admin/users' },
    { label: t('admin.stats.reviews'), value: reviews.filter((r) => r.moderationStatus === 'published').length, sub: t('admin.stats.hidden', { count: reviews.filter((r) => r.moderationStatus === 'hidden').length }), icon: MessageSquare, to: '/admin/reviews' },
    { label: t('admin.stats.pending'), value: suggestions.filter((s) => s.status === 'pending').length, icon: MessageSquareWarning, to: '/admin/suggestions', highlight: true },
  ];

  const recentMenus = [...places]
    .filter((p) => p.lastMenuUpdatedAt)
    .sort((a, b) => (toDate(b.lastMenuUpdatedAt)?.getTime() || 0) - (toDate(a.lastMenuUpdatedAt)?.getTime() || 0))
    .slice(0, 6);

  return (
    <>
      <header className="page-head">
        <h1 className="page-title">{t('admin.dashboardTitle')}</h1>
        <p className="page-sub">{t('admin.dashboardSub')}</p>
      </header>
      <div className="stat-grid stat-grid-5">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className={`stat-card ${s.highlight && s.value > 0 ? 'is-highlight' : ''}`}>
            <s.icon size={20} aria-hidden="true" />
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
            {s.sub && <span className="stat-sub">{s.sub}</span>}
          </Link>
        ))}
      </div>
      <section className="section-card" aria-labelledby="recent-menus">
        <h2 id="recent-menus" className="section-title with-icon"><CalendarClock size={20} aria-hidden="true" /> {t('admin.recentMenus')}</h2>
        {recentMenus.length === 0 ? (
          <p className="muted">{t('admin.noRows')}</p>
        ) : (
          <ul className="activity-list">
            {recentMenus.map((p) => (
              <li key={p.id} className="activity-row">
                <Link to={`/admin/menus?place=${p.id}`} className="text-link">{loc(p, 'name', lang)}</Link>
                <span className="muted">{formatDate(p.lastMenuUpdatedAt, lang, { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
