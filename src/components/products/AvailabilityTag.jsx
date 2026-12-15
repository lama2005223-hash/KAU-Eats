import { useTranslation } from 'react-i18next';

export default function AvailabilityTag({ availability = 'unknown' }) {
  const { t } = useTranslation();
  if (!availability || availability === 'unknown') return null;
  return <span className={`status status-${availability}`}>{t(`availability.${availability}`)}</span>;
}
