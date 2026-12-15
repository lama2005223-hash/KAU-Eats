import { Scale, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCompare } from '../../context/CompareContext.jsx';

export default function CompareButton({ id, name, compact = false }) {
  const { t } = useTranslation();
  const { isCompared, toggleCompare } = useCompare();
  const active = isCompared(id);
  return (
    <button
      type="button"
      className={`btn btn-sm ${active ? 'btn-gold' : 'btn-outline'}`}
      aria-pressed={active}
      aria-label={active ? t('compare.removeLabel', { name }) : t('compare.addLabel', { name })}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleCompare(id);
      }}
    >
      {active ? <Check size={16} aria-hidden="true" /> : <Scale size={16} aria-hidden="true" />}
      {!compact && <span>{active ? t('compare.inCompare') : t('compare.add')}</span>}
    </button>
  );
}
