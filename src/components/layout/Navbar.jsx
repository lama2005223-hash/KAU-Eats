import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, User, X, Scale } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Logo from '../common/Logo.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import LanguageToggle from '../common/LanguageToggle.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCompare } from '../../context/CompareContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { initials } from '../../utils/format.js';

function AccountMenu() {
  const { t } = useTranslation();
  const { displayName, profile, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const doLogout = async () => {
    setOpen(false);
    try {
      await logout();
      showToast({ type: 'success', message: t('auth.loggedOut') });
      navigate('/');
    } catch {
      showToast({ type: 'error', message: t('errors.generic') });
    }
  };

  return (
    <div className="account" ref={ref}>
      <button type="button" className="account-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="avatar" aria-hidden="true">
          {initials(displayName) || <User size={16} />}
        </span>
        <span className="account-name">{displayName}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="dropdown" role="menu">
          <div className="dropdown-head">
            <strong>{displayName}</strong>
            <span className="muted">{profile?.email}</span>
          </div>
          <Link role="menuitem" to="/profile" className="dropdown-item" onClick={() => setOpen(false)}>
            <User size={16} aria-hidden="true" /> {t('nav.profile')}
          </Link>
          <Link role="menuitem" to="/favorites" className="dropdown-item" onClick={() => setOpen(false)}>
            <Heart size={16} aria-hidden="true" /> {t('nav.myFavorites')}
          </Link>
          {isAdmin && (
            <Link role="menuitem" to="/admin" className="dropdown-item" onClick={() => setOpen(false)}>
              <LayoutDashboard size={16} aria-hidden="true" /> {t('nav.admin')}
            </Link>
          )}
          <button role="menuitem" type="button" className="dropdown-item" onClick={doLogout}>
            <LogOut size={16} aria-hidden="true" /> {t('nav.logout')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated, isAdmin, initializing, authAvailable } = useAuth();
  const { ids } = useCompare();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPath, setLastPath] = useState(location.pathname);

  // Close the mobile menu after navigation (derived-state pattern, no effect needed).
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMobileOpen(false);
  }

  const links = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/explore', label: t('nav.explore') },
    { to: '/favorites', label: t('nav.favorites') },
    { to: '/compare', label: t('nav.compare'), badge: ids.length || null },
  ];

  return (
    <header className="nav-wrap">
      <nav className="navbar" aria-label={t('nav.main')}>
        <Link to="/" className="nav-brand" aria-label={t('nav.homeAria')}>
          <Logo size={34} />
        </Link>

        <ul className={`nav-links ${mobileOpen ? 'is-open' : ''}`} id="primary-nav">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
                {l.label}
                {l.badge && (
                  <span className="nav-badge" aria-label={t('compare.badge', { count: l.badge })}>
                    <Scale size={11} aria-hidden="true" />
                    {l.badge}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
          {isAdmin && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => `nav-link nav-admin ${isActive ? 'is-active' : ''}`}>
                <LayoutDashboard size={16} aria-hidden="true" /> {t('nav.admin')}
              </NavLink>
            </li>
          )}
          <li className="nav-mobile-tools">
            <LanguageToggle />
          </li>
        </ul>

        <div className="nav-tools">
          <span className="nav-desktop-only">
            <LanguageToggle />
          </span>
          <ThemeToggle />
          {authAvailable && !initializing &&
            (isAuthenticated ? (
              <AccountMenu />
            ) : (
              <Link to="/login" state={{ from: location }} className="btn btn-primary btn-sm">
                {t('nav.login')}
              </Link>
            ))}
          <button
            type="button"
            className="icon-btn nav-burger"
            aria-expanded={mobileOpen}
            aria-controls="primary-nav"
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
