import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Labelled input/textarea/select with accessible error and hint text.
 * `error` is an i18n key (or already-translated string).
 */
export default function FormInput({
  label, name, type = 'text', value, onChange, error, hint, required, as = 'input',
  options, children, className = '', icon: Icon, ...rest
}) {
  const { t } = useTranslation();
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined;
  const isPassword = type === 'password';
  const common = {
    id,
    name,
    value: value ?? '',
    onChange,
    required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    ...rest,
  };

  let control;
  if (as === 'textarea') control = <textarea className="input textarea" {...common} />;
  else if (as === 'select') {
    control = (
      <select className="input select" {...common}>
        {options?.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
        {children}
      </select>
    );
  } else {
    control = (
      <input className={`input ${Icon ? 'has-icon' : ''} ${isPassword ? 'has-toggle' : ''}`} type={isPassword && reveal ? 'text' : type} {...common} />
    );
  }

  return (
    <div className={`field ${error ? 'field-error' : ''} ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      <div className="input-wrap">
        {Icon && <Icon className="input-icon" size={18} aria-hidden="true" />}
        {control}
        {isPassword && (
          <button
            type="button"
            className="input-toggle icon-btn icon-btn-sm"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? t('auth.hidePassword') : t('auth.showPassword')}
            aria-pressed={reveal}
          >
            {reveal ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error-text" role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
