import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from './AdminLayout.jsx';
import AdminTable from '../../components/admin/AdminTable.jsx';
import { ConfirmDialog } from '../../components/common/Modal.jsx';
import { RatingStars } from '../../components/common/RatingStars.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { setReviewModeration, deleteReview } from '../../services/reviewsService.js';
import { errorKey } from '../../utils/errors.js';
import { formatDate, loc, toDate } from '../../utils/format.js';

/** Hide/restore/remove reviews. Public rating averages use published reviews only, so they update automatically. */
export default function ManageReviews() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { reviews, places, placeById, reload } = useAdmin();
  const { showToast } = useToast();
  const [placeFilter, setPlaceFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const rows = reviews
    .filter((r) => (!placeFilter || r.placeId === placeFilter) && (!statusFilter || r.moderationStatus === statusFilter))
    .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0));

  const moderate = async (r, status) => {
    try {
      await setReviewModeration(r.id, status);
      await reload('reviews');
      showToast({ type: 'success', message: t(status === 'hidden' ? 'admin.reviewHidden' : 'admin.reviewRestored') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteReview(toDelete.id);
      await reload('reviews');
      showToast({ type: 'success', message: t('admin.deleted') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1 className="page-title">{t('admin.nav.reviews')}</h1>
        <p className="page-sub">{t('admin.reviewsSub')}</p>
      </header>
      <section className="section-card">
        <AdminTable
          rows={rows}
          caption={t('admin.nav.reviews')}
          searchText={(r) => `${r.displayName} ${r.comment} ${placeById[r.placeId]?.nameEn}`}
          filters={
            <>
              <select className="input select input-sm" value={placeFilter} onChange={(e) => setPlaceFilter(e.target.value)} aria-label={t('admin.form.place')}>
                <option value="">{t('admin.allPlaces')}</option>
                {places.map((p) => <option key={p.id} value={p.id}>{loc(p, 'name', lang)}</option>)}
              </select>
              <select className="input select input-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label={t('admin.filter')}>
                <option value="">{t('admin.filterAll')}</option>
                <option value="published">{t('admin.published')}</option>
                <option value="hidden">{t('admin.hidden')}</option>
              </select>
            </>
          }
          columns={[
            {
              key: 'review', header: t('reviews.title'),
              render: (r) => (
                <span className="cell-main">
                  <span><strong>{r.displayName}</strong> <RatingStars value={r.rating} showValue={false} size={13} /></span>
                  {r.comment ? <span className="clamp-3">{r.comment}</span> : <span className="muted">{t('admin.noComment')}</span>}
                </span>
              ),
            },
            { key: 'place', header: t('admin.form.place'), render: (r) => <Link to={`/places/${r.placeId}#reviews`} className="text-link">{loc(placeById[r.placeId], 'name', lang) || r.placeId}</Link> },
            { key: 'date', header: t('admin.date'), render: (r) => formatDate(r.createdAt, lang) },
            { key: 'status', header: t('admin.status'), render: (r) => <span className={`status ${r.moderationStatus === 'hidden' ? 'status-closed' : 'status-open'}`}>{t(r.moderationStatus === 'hidden' ? 'admin.hidden' : 'admin.published')}</span> },
            {
              key: 'actions', header: t('common.actions'), className: 'col-actions',
              render: (r) => (
                <span className="btn-row">
                  {r.moderationStatus === 'hidden' ? (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => moderate(r, 'published')}><Eye size={15} aria-hidden="true" /> {t('admin.restore')}</button>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => moderate(r, 'hidden')}><EyeOff size={15} aria-hidden="true" /> {t('admin.hide')}</button>
                  )}
                  <button type="button" className="icon-btn text-danger" onClick={() => setToDelete(r)} aria-label={t('admin.deleteItem', { name: r.displayName })}><Trash2 size={16} aria-hidden="true" /></button>
                </span>
              ),
            },
          ]}
        />
      </section>
      <ConfirmDialog open={Boolean(toDelete)} title={t('admin.confirmDeleteTitle')} message={t('admin.confirmDeleteReview')} confirmLabel={t('common.delete')}
        busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
