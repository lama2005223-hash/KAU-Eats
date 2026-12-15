import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ExternalLink, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from './AdminLayout.jsx';
import AdminTable from '../../components/admin/AdminTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import FormInput from '../../components/common/FormInput.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { updateSuggestion } from '../../services/suggestionsService.js';
import { errorKey } from '../../utils/errors.js';
import { formatDate, formatPrice, loc, toDate } from '../../utils/format.js';
import { SUGGESTION_STATUSES } from '../../utils/constants.js';

/**
 * Review update suggestions. Changing a status NEVER edits dining data —
 * the admin applies a verified correction explicitly via the linked editor.
 */
export default function ManageSuggestions() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { suggestions, placeById, products, reload } = useAdmin();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState({ status: 'pending', adminNotes: '' });
  const [busy, setBusy] = useState(false);
  const productById = Object.fromEntries(products.map((p) => [p.id, p]));

  const rows = suggestions
    .filter((s) => !statusFilter || s.status === statusFilter)
    .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0));

  const view = (s) => {
    setOpen(s);
    setForm({ status: s.status === 'pending' ? 'underReview' : s.status, adminNotes: s.adminNotes || '' });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSuggestion(open.id, { ...form, reviewerUid: user.uid });
      await reload('suggestions');
      setOpen(null);
      showToast({ type: 'success', message: t('admin.suggestionUpdated') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
    }
  };

  const place = open ? placeById[open.placeId] : null;
  const product = open?.productId ? productById[open.productId] : null;

  return (
    <>
      <header className="page-head">
        <h1 className="page-title">{t('admin.nav.suggestions')}</h1>
        <p className="page-sub">{t('admin.suggestionsSub')}</p>
      </header>
      <section className="section-card">
        <AdminTable
          rows={rows}
          caption={t('admin.nav.suggestions')}
          searchText={(s) => `${s.description} ${s.userDisplayName} ${placeById[s.placeId]?.nameEn}`}
          filters={
            <select className="input select input-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label={t('admin.status')}>
              <option value="">{t('admin.filterAll')}</option>
              {SUGGESTION_STATUSES.map((s) => <option key={s} value={s}>{t(`suggest.status.${s}`)}</option>)}
            </select>
          }
          columns={[
            {
              key: 'type', header: t('suggest.type'),
              render: (s) => (
                <span className="cell-main">
                  <strong>{t(`suggest.types.${s.correctionType}`)}</strong>
                  <span className="muted clamp-2">{s.description}</span>
                </span>
              ),
            },
            {
              key: 'target', header: t('admin.form.place'),
              render: (s) => (
                <span className="cell-main">
                  <span>{loc(placeById[s.placeId], 'name', lang) || s.placeId}</span>
                  {s.productId && <span className="muted">{loc(productById[s.productId], 'name', lang) || s.productId}</span>}
                </span>
              ),
            },
            { key: 'by', header: t('admin.submittedBy'), render: (s) => s.userDisplayName || '—' },
            { key: 'date', header: t('admin.date'), render: (s) => formatDate(s.createdAt, lang) },
            { key: 'status', header: t('admin.status'), render: (s) => <span className={`status status-s-${s.status}`}>{t(`suggest.status.${s.status}`)}</span> },
            {
              key: 'actions', header: t('common.actions'), className: 'col-actions',
              render: (s) => <button type="button" className="btn btn-outline btn-sm" onClick={() => view(s)}><Eye size={15} aria-hidden="true" /> {t('admin.review')}</button>,
            },
          ]}
        />
      </section>

      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={t('admin.reviewSuggestion')} size="lg">
        {open && (
          <form onSubmit={save} className="admin-form" noValidate>
            <dl className="detail-list">
              <div><dt>{t('suggest.type')}</dt><dd>{t(`suggest.types.${open.correctionType}`)}</dd></div>
              <div><dt>{t('admin.form.place')}</dt><dd>{loc(place, 'name', lang) || open.placeId}</dd></div>
              {open.productId && (
                <div>
                  <dt>{t('suggest.product')}</dt>
                  <dd>{loc(product, 'name', lang) || open.productId}{product ? ` — ${formatPrice(product.price, lang) || t('product.priceUnknown')}` : ''}</dd>
                </div>
              )}
              <div><dt>{t('admin.submittedBy')}</dt><dd>{open.userDisplayName || '—'} · {formatDate(open.createdAt, lang)}</dd></div>
              <div><dt>{t('suggest.description')}</dt><dd className="pre-wrap">{open.description}</dd></div>
            </dl>
            {open.supportingImageUrl && (
              <a href={open.supportingImageUrl} target="_blank" rel="noopener noreferrer" className="supporting-img">
                <img src={open.supportingImageUrl} alt={t('suggest.image')} />
              </a>
            )}
            <div className="btn-row">
              {place && <Link to={`/places/${place.id}`} className="btn btn-ghost btn-sm" target="_blank"><ExternalLink size={15} aria-hidden="true" /> {t('admin.viewPublic', { name: '' })}</Link>}
              {place && <Link to={`/admin/places?edit=${place.id}`} className="btn btn-outline btn-sm"><Pencil size={15} aria-hidden="true" /> {t('admin.applyToPlace')}</Link>}
              {product && <Link to={`/admin/menus?edit=${product.id}`} className="btn btn-outline btn-sm"><Pencil size={15} aria-hidden="true" /> {t('admin.applyToProduct')}</Link>}
            </div>
            <p className="fine-print">{t('admin.applyNote')}</p>
            <FormInput as="select" label={t('admin.status')} name="status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              options={SUGGESTION_STATUSES.map((s) => ({ value: s, label: t(`suggest.status.${s}`) }))} />
            <FormInput as="textarea" rows={3} maxLength={2000} label={t('admin.notes')} name="adminNotes" value={form.adminNotes} onChange={(e) => setForm((f) => ({ ...f, adminNotes: e.target.value }))} hint={t('admin.notesHint')} />
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(null)}>{t('common.cancel')}</button>
              <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
