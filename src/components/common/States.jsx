import { Inbox, TriangleAlert, LoaderCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LoadingSpinner({ label, size = 28, inline = false }) {
  const { t } = useTranslation();
  return (
    <div className={inline ? 'spinner-inline' : 'spinner-wrap'} role="status" aria-live="polite">
      <LoaderCircle className="spin" size={size} aria-hidden="true" />
      <span className={inline ? '' : 'visually-hidden'}>{label || t('common.loading')}</span>
    </div>
  );
}

export function SkeletonCard({ variant = 'place' }) {
  return (
    <div className={`card skeleton-card skeleton-${variant}`} aria-hidden="true">
      <div className="skeleton skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton skeleton-line w-70" />
        <div className="skeleton skeleton-line w-40" />
        <div className="skeleton skeleton-line w-55" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6, variant }) {
  const { t } = useTranslation();
  return (
    <div className="card-grid" role="status" aria-label={t('common.loading')}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} variant={variant} />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="state-box empty-state">
      <span className="state-icon">
        <Icon size={28} aria-hidden="true" />
      </span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title, message, onRetry }) {
  const { t } = useTranslation();
  return (
    <div className="state-box error-state" role="alert">
      <span className="state-icon state-icon-error">
        <TriangleAlert size={28} aria-hidden="true" />
      </span>
      <h3>{title || t('errors.loadTitle')}</h3>
      <p>{message || t('errors.loadMessage')}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> {t('common.retry')}
        </button>
      )}
    </div>
  );
}
