import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingSpinner } from '../components/common/States.jsx';

/**
 * UX-level guard: waits for Firebase to restore the session, then redirects
 * guests to /login while remembering where they were going.
 * Real protection is enforced by Firestore/Storage security rules.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();
  if (initializing) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  return children || <Outlet />;
}
