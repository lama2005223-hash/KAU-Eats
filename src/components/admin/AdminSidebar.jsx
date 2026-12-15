import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Store, BookOpen, Users, MessageSquare, MessageSquareWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function AdminSidebar({ pendingCount = 0 }) {
  const { t } = useTranslation();
  const items = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: t('admin.nav.dashboard') },
    { to: '/admin/places', icon: Store, label: t('admin.nav.places') },
    { to: '/admin/menus', icon: BookOpen, label: t('admin.nav.menus') },
    { to: '/admin/users', icon: Users, label: t('admin.nav.users') },
    { to: '/admin/reviews', icon: MessageSquare, label: t('admin.nav.reviews') },
    { to: '/admin/suggestions', icon: MessageSquareWarning, label: t('admin.nav.suggestions'), badge: pendingCount },
  ];
  return (
    <nav className="admin-sidebar" aria-label={t('admin.nav.label')}>
      <p className="admin-sidebar-title">{t('admin.title')}</p>
      <ul>
        {items.map((i) => (
          <li key={i.to}>
            <NavLink to={i.to} end={i.end} className={({ isActive }) => `admin-link ${isActive ? 'is-active' : ''}`}>
              <i.icon size={18} aria-hidden="true" />
              <span>{i.label}</span>
              {i.badge > 0 && <span className="nav-badge" aria-label={t('admin.pendingBadge', { count: i.badge })}>{i.badge}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
