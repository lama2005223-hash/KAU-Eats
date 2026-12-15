import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingSpinner, EmptyState } from '../components/common/States.jsx';

/**
 * Shows admin pages only when the ID token carries the `admin` custom claim.
 * Hiding the page is a convenience — security rules reject non-admin writes regardless.
 */
export default function AdminRoute({ children }) {
  const { t } = useTranslation();
  const { isAuthenticated, isAdmin, initializing } = useAuth();
  const location = useLocation();
  if (initializing) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!isAdmin) {
    return (
      <div className="container page">
        <EmptyState
          icon={ShieldAlert}
          title={t('admin.forbiddenTitle')}
          message={t('admin.forbiddenMessage')}
          action={
            <Link to="/" className="btn btn-primary">
              {t('notFound.home')}
            </Link>
          }
        />
      </div>
    );
  }
  return children || <Outlet />;
}
