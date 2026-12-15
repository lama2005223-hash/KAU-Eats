import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { fetchMyReview, saveReview, deleteReview } from '../../services/reviewsService.js';
import { errorKey } from '../../utils/errors.js';
import { toDate } from '../../utils/format.js';
import { RatingStars } from '../common/RatingStars.jsx';
import { ConfirmDialog } from '../common/Modal.jsx';
import { EmptyState, LoadingSpinner } from '../common/States.jsx';
import ReviewCard from './ReviewCard.jsx';
import ReviewForm from './ReviewForm.jsx';

export default function ReviewsSection({ placeId, placeName }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { user, displayName, authAvailable } = useAuth();
  const { reviews, ratingStats, refreshReviews } = useData();
  const { showToast } = useToast();
  const [mine, setMine] = useState(null);
  const [loadingMine, setLoadingMine] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const stats = ratingStats[placeId] || { count: 0, average: 0, distribution: [0, 0, 0, 0, 0] };
  const list = useMemo(
    () =>
      reviews
        .filter((r) => r.placeId === placeId && r.userId !== user?.uid)
        .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0)),
    [reviews, placeId, user],
  );

  const loadMine = useCallback(async () => {
    if (!user) return setMine(null);
    setLoadingMine(true);
    try {
      setMine(await fetchMyReview(user.uid, placeId));
    } catch {
      setMine(null);
    } finally {
      setLoadingMine(false);
    }
  }, [user, placeId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMine();
  }, [loadMine]);

  const submit = async ({ rating, comment }) => {
    setBusy(true);
    try {
      await saveReview({ uid: user.uid, displayName: displayName || t('reviews.student'), placeId, rating, comment, existing: mine });
      await Promise.all([loadMine(), refreshReviews()]);
      setEditing(false);
      showToast({ type: 'success', message: t(mine ? 'reviews.updated' : 'reviews.submitted') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteReview(mine.id);
      setMine(null);
      setConfirmDelete(false);
      await refreshReviews();
      showToast({ type: 'success', message: t('reviews.deleted') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
    }
  };

  const max = Math.max(1, ...stats.distribution);

  return (
    <section className="section-card" aria-labelledby="reviews-heading" id="reviews">
      <h2 id="reviews-heading" className="section-title">
        {t('reviews.title')}
      </h2>

      <div className="reviews-summary">
        <div className="reviews-average">
          <span className="big-number">{stats.count ? stats.average.toFixed(1) : '–'}</span>
          <RatingStars value={stats.average} showValue={false} size={18} />
          <span className="muted">{t('reviews.count', { count: stats.count })}</span>
        </div>
        <ul className="distribution" aria-label={t('reviews.distribution')}>
          {[5, 4, 3, 2, 1].map((star) => {
            const n = stats.distribution[star - 1];
            return (
              <li key={star}>
                <span className="dist-label">{t('reviews.starShort', { count: star })}</span>
                <span className="dist-bar" aria-hidden="true">
                  <span style={{ width: `${(n / max) * 100}%` }} />
                </span>
                <span className="dist-count">{n}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="my-review">
        {!authAvailable ? null : !user ? (
          <p className="muted">
            <Link to="/login" state={{ from: location }} className="text-link">
              {t('reviews.loginToReview')}
            </Link>
          </p>
        ) : loadingMine ? (
          <LoadingSpinner inline />
        ) : mine && !editing ? (
          <ReviewCard
            review={mine}
            isOwn
            actions={
              <div className="review-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
                  <Pencil size={15} aria-hidden="true" /> {t('common.edit')}
                </button>
                <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={15} aria-hidden="true" /> {t('common.delete')}
                </button>
              </div>
            }
          />
        ) : (
          <>
            <h3 className="sub-title">{mine ? t('reviews.editYours') : t('reviews.writeFor', { name: placeName })}</h3>
            <ReviewForm initial={mine} busy={busy} onSubmit={submit} onCancel={mine ? () => setEditing(false) : undefined} />
          </>
        )}
      </div>

      {list.length === 0 ? (
        !mine && <EmptyState icon={MessageSquare} title={t('reviews.emptyTitle')} message={t('reviews.emptyMessage')} />
      ) : (
        <div className="review-list">
          {list.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={t('reviews.deleteTitle')}
        message={t('reviews.deleteMessage')}
        confirmLabel={t('common.delete')}
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </section>
  );
}
