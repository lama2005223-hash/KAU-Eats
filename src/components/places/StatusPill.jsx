import { useTranslation } from 'react-i18next';

/** Operating status shown with text + shape, never colour alone. */
export default function StatusPill({ status = 'unknown' }) {
  const { t } = useTranslation();
  if (!status || status === 'unknown') return <span className="status status-unknown">{t('status.unknown')}</span>;
  return (
    <span className={`status status-${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {t(`status.${status}`)}
    </span>
  );
}
