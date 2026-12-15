import { useId } from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Read-only star display with an accessible text equivalent. */
export function RatingStars({ value = 0, count, size = 16, showValue = true }) {
  const { t } = useTranslation();
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="rating" aria-label={t('reviews.ratingLabel', { value: value.toFixed(1), count: count ?? 0 })}>
      <span className="stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size} className={i <= rounded ? 'star-on' : i - 0.5 === rounded ? 'star-half' : 'star-off'} />
        ))}
      </span>
      {showValue && (
        <span className="rating-text" aria-hidden="true">
          {count ? value.toFixed(1) : '–'}
          {count !== undefined && <span className="muted"> ({count})</span>}
        </span>
      )}
    </span>
  );
}

/** Keyboard-accessible star input built on native radio buttons. */
export function RatingInput({ value, onChange, error }) {
  const { t } = useTranslation();
  const name = useId();
  return (
    <fieldset className={`rating-input ${error ? 'field-error' : ''}`} aria-describedby={error ? `${name}-err` : undefined}>
      <legend className="field-label">
        {t('reviews.yourRating')} <span className="req" aria-hidden="true">*</span>
      </legend>
      <div className="rating-input-stars">
        {[1, 2, 3, 4, 5].map((i) => (
          <label key={i} className={`star-label ${i <= (value || 0) ? 'active' : ''}`}>
            <input
              type="radio"
              name={name}
              value={i}
              checked={value === i}
              onChange={() => onChange(i)}
              className="visually-hidden"
            />
            <Star size={28} aria-hidden="true" />
            <span className="visually-hidden">{t('reviews.starCount', { count: i })}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-err`} className="field-error-text" role="alert">
          {t(error)}
        </p>
      )}
    </fieldset>
  );
}
