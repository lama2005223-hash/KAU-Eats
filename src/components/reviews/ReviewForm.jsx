import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RatingInput } from '../common/RatingStars.jsx';
import FormInput from '../common/FormInput.jsx';
import { validateReview } from '../../utils/validation.js';
import { REVIEW_MAX_LENGTH } from '../../utils/constants.js';

export default function ReviewForm({ initial, onSubmit, onCancel, busy }) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(initial?.rating || 0);
  const [comment, setComment] = useState(initial?.comment || '');
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const errs = validateReview({ rating, comment });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ rating, comment });
  };

  return (
    <form className="review-form" onSubmit={submit} noValidate>
      <RatingInput value={rating} onChange={setRating} error={errors.rating} />
      <FormInput
        as="textarea"
        label={t('reviews.commentLabel')}
        name="comment"
        rows={4}
        maxLength={REVIEW_MAX_LENGTH}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={errors.comment}
        hint={t('reviews.charCount', { count: comment.length, max: REVIEW_MAX_LENGTH })}
      />
      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            {t('common.cancel')}
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? t('common.saving') : initial ? t('reviews.update') : t('reviews.submit')}
        </button>
      </div>
    </form>
  );
}
