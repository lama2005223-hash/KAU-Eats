import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ICONS = { success: CircleCheck, error: TriangleAlert, info: Info };

export default function Toast({ type, message, onClose }) {
  const { t } = useTranslation();
  const Icon = ICONS[type] || Info;
  return (
    <div className={`toast toast-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={20} aria-hidden="true" />
      <span className="toast-message">{message}</span>
      <button type="button" className="icon-btn icon-btn-sm" onClick={onClose} aria-label={t('common.dismiss')}>
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
