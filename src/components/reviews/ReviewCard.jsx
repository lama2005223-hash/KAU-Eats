import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate, initials } from '../../utils/format.js';
import { RatingStars } from '../common/RatingStars.jsx';

/** A single review. Only the display name is shown — never an email address. */
export default function ReviewCard({ review, isOwn = false, actions }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const edited = review.updatedAt && review.createdAt && review.updatedAt?.seconds !== review.createdAt?.seconds;
  return (
    <article className={`review-card ${isOwn ? 'is-own' : ''}`}>
      <header className="review-head">
        <span className="avatar avatar-sm" aria-hidden="true">
          {initials(review.displayName)}
        </span>
        <div>
          <p className="review-name">
            {review.displayName}
            {isOwn && <span className="chip chip-soft chip-xs">{t('reviews.yourReview')}</span>}
            {review.moderationStatus === 'hidden' && <span className="chip chip-warn chip-xs">{t('reviews.hiddenByModerator')}</span>}
          </p>
          <p className="review-date">
            {formatDate(review.createdAt, lang)}
            {edited && ` · ${t('reviews.edited')}`}
          </p>
        </div>
        <span className="review-rating">
          <RatingStars value={review.rating} size={14} showValue={false} />
        </span>
      </header>
      {review.comment && <p className="review-text">{review.comment}</p>}
      {actions}
    </article>
  );
}
