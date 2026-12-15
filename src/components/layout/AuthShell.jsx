import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';
import { LogoMark } from '../common/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

/** Shared card layout for login / register / password reset. */
export default function AuthShell({ title, subtitle, children, footer }) {
  const { t } = useTranslation();
  const { authAvailable } = useAuth();
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <LogoMark size={48} />
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        {!authAvailable && (
          <div className="notice notice-warn" role="note">
            <Info size={18} aria-hidden="true" />
            <span>{t('errors.notConfigured')}</span>
          </div>
        )}
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </div>
    </div>
  );
}
