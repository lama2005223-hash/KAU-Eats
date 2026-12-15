import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Archive, ArchiveRestore, Trash2, Eye, EyeOff, Images } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from './AdminLayout.jsx';
import Modal, { ConfirmDialog } from '../../components/common/Modal.jsx';
import AdminTable from '../../components/admin/AdminTable.jsx';
import FormInput from '../../components/common/FormInput.jsx';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  buildProductDoc, saveProduct, newProductId, setProductArchived, deleteProduct, patchProduct,
} from '../../services/productsService.js';
import { uploadImage, deleteImageByUrl } from '../../services/storageService.js';
import { errorKey } from '../../utils/errors.js';
import { formatPrice, loc, formatDate } from '../../utils/format.js';
import { validateProductForm } from '../../utils/validation.js';
import { PRODUCT_CATEGORIES, AVAILABILITY } from '../../utils/constants.js';

const EMPTY = {
  placeId: '', nameEn: '', nameAr: '', descriptionEn: '', descriptionAr: '', category: 'coffee', comparisonGroup: '',
  searchAliases: '', price: '', size: '', imageUrl: null, availability: 'unknown', isPublished: true, isArchived: false, isDemo: false,
};

function toForm(p, placeId) {
  if (!p) return { ...EMPTY, placeId: placeId || '' };
  return {
    ...EMPTY,
    ...Object.fromEntries(Object.entries(p).filter(([k, v]) => k in EMPTY && v !== null && v !== undefined)),
    price: typeof p.price === 'number' ? String(p.price) : '',
    searchAliases: (p.searchAliases || []).join(', '),
  };
}

function ProductForm({ initial, places, defaultPlace, onSave, onCancel, busy, progress }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const [form, setForm] = useState(() => toForm(initial, defaultPlace));
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const groups = useAdmin().products.map((p) => p.comparisonGroup).filter(Boolean);
  const uniqueGroups = [...new Set(groups)].sort();

  const submit = (e) => {
    e.preventDefault();
    const errs = validateProductForm(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ form, file });
  };

  return (
    <form onSubmit={submit} noValidate className="admin-form">
      <div className="form-grid-2">
        <FormInput as="select" label={t('admin.form.place')} name="placeId" value={form.placeId} onChange={set('placeId')} error={errors.placeId} required>
          <option value="">{t('suggest.choosePlace')}</option>
          {places.map((p) => <option key={p.id} value={p.id}>{loc(p, 'name', lang)}{p.isArchived ? ` (${t('admin.archivedLabel')})` : ''}</option>)}
        </FormInput>
        <FormInput as="select" label={t('admin.form.category')} name="category" value={form.category} onChange={set('category')} error={errors.category} required
          options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: t(`categories.${c}`) }))} />
        <FormInput label={t('admin.form.nameEn')} name="nameEn" value={form.nameEn} onChange={set('nameEn')} error={errors.nameEn} required />
        <FormInput label={t('admin.form.nameAr')} name="nameAr" value={form.nameAr} onChange={set('nameAr')} dir="rtl" lang="ar" />
        <FormInput as="textarea" rows={2} label={t('admin.form.descriptionEn')} name="descriptionEn" value={form.descriptionEn} onChange={set('descriptionEn')} />
        <FormInput as="textarea" rows={2} label={t('admin.form.descriptionAr')} name="descriptionAr" value={form.descriptionAr} onChange={set('descriptionAr')} dir="rtl" lang="ar" />
        <FormInput label={t('admin.form.price')} name="price" inputMode="decimal" value={form.price} onChange={set('price')} error={errors.price} hint={t('admin.form.priceHint')} />
        <FormInput label={t('admin.form.size')} name="size" value={form.size} onChange={set('size')} hint={t('admin.form.sizeHint')} />
        <FormInput as="select" label={t('admin.form.availability')} name="availability" value={form.availability} onChange={set('availability')}
          options={AVAILABILITY.map((a) => ({ value: a, label: t(`availability.${a}`) }))} />
        <div>
          <FormInput label={t('admin.form.comparisonGroup')} name="comparisonGroup" value={form.comparisonGroup} onChange={set('comparisonGroup')} list="cmp-groups" hint={t('admin.form.comparisonGroupHint')} />
          <datalist id="cmp-groups">{uniqueGroups.map((g) => <option key={g} value={g} />)}</datalist>
        </div>
      </div>
      <FormInput label={t('admin.form.aliases')} name="searchAliases" value={form.searchAliases} onChange={set('searchAliases')} hint={t('admin.form.aliasesHint')} />
      <ImageUploader label={t('admin.form.productImage')} file={file} onFile={setFile} currentUrl={form.imageUrl} onRemoveCurrent={() => setForm((f) => ({ ...f, imageUrl: null }))} progress={progress} optional
        onPathChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} />
      <label className="checkbox"><input type="checkbox" checked={form.isPublished} onChange={set('isPublished')} /> {t('admin.form.published')}</label>
      <label className="checkbox"><input type="checkbox" checked={form.isDemo} onChange={set('isDemo')} /> {t('admin.form.isDemo')}</label>
      <div className="modal-actions sticky-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
      </div>
    </form>
  );
}

export default function ManageMenus() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { products, places, placeById, reload } = useAdmin();
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const placeFilter = params.get('place') || '';
  const editId = params.get('edit');
  const [status, setStatus] = useState('active');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const editing = editId === 'new' ? {} : editId ? products.find((p) => p.id === editId) : null;
  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: k === 'edit' && !v });
  };

  const rows = useMemo(
    () =>
      products.filter(
        (p) => (!placeFilter || p.placeId === placeFilter) && (status === 'all' ? true : status === 'archived' ? p.isArchived : !p.isArchived),
      ),
    [products, placeFilter, status],
  );
  const sortedPlaces = useMemo(() => [...places].sort((a, b) => (a.nameEn || '').localeCompare(b.nameEn || '')), [places]);
  const selectedPlace = placeById[placeFilter];

  const save = async ({ form, file }) => {
    setBusy(true);
    const before = editing?.id ? editing : null;
    const id = before ? before.id : newProductId();
    try {
      const imageUrl = file ? await uploadImage(`products/${id}`, file, setProgress) : form.imageUrl;
      const data = buildProductDoc({ ...form, imageUrl });
      await saveProduct(id, data, before);
      if (before?.imageUrl && before.imageUrl !== imageUrl) await deleteImageByUrl(before.imageUrl).catch(() => {});
      await reload('products', 'places');
      setParam('edit', null);
      showToast({ type: 'success', message: t('admin.menuSaved') });
    } catch (err) {
      showToast({ type: 'error', message: t(err.code?.startsWith('validation.') ? err.code : errorKey(err)) });
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const quick = async (product, patch) => {
    try {
      await patchProduct(product, patch);
      await reload('products', 'places');
      showToast({ type: 'success', message: t('admin.menuSaved') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    }
  };

  const runConfirm = async () => {
    const { type, product } = confirm;
    setBusy(true);
    try {
      if (type === 'archive') await setProductArchived(product, true);
      if (type === 'delete') {
        await deleteProduct(product);
        await deleteImageByUrl(product.imageUrl).catch(() => {});
      }
      await reload('products', 'places');
      showToast({ type: 'success', message: t(type === 'archive' ? 'admin.archived' : 'admin.deleted') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  return (
    <>
      <header className="page-head page-head-row">
        <div>
          <h1 className="page-title">{t('admin.nav.menus')}</h1>
          <p className="page-sub">{t('admin.menusSub')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setParam('edit', 'new')}>
          <Plus size={16} aria-hidden="true" /> {t('admin.addProduct')}
        </button>
      </header>

      {selectedPlace && (
        <div className="notice">
          <Images size={18} aria-hidden="true" />
          <span>
            {t('admin.menuFor', { name: loc(selectedPlace, 'name', lang) })} · {t('place.menuUpdated', { date: formatDate(selectedPlace.lastMenuUpdatedAt, lang) || '—' })}
          </span>
          <Link to={`/admin/places?edit=${selectedPlace.id}`} className="text-link">{t('admin.editMenuImages')}</Link>
        </div>
      )}

      <section className="section-card">
        <AdminTable
          rows={rows}
          caption={t('admin.nav.menus')}
          searchText={(p) => `${p.nameEn} ${p.nameAr} ${(p.searchAliases || []).join(' ')} ${p.comparisonGroup} ${placeById[p.placeId]?.nameEn}`}
          filters={
            <>
              <select className="input select input-sm" value={placeFilter} onChange={(e) => setParam('place', e.target.value)} aria-label={t('admin.form.place')}>
                <option value="">{t('admin.allPlaces')}</option>
                {sortedPlaces.map((p) => <option key={p.id} value={p.id}>{loc(p, 'name', lang)}</option>)}
              </select>
              <select className="input select input-sm" value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('admin.filter')}>
                <option value="active">{t('admin.filterActive')}</option>
                <option value="archived">{t('admin.filterArchived')}</option>
                <option value="all">{t('admin.filterAll')}</option>
              </select>
            </>
          }
          columns={[
            {
              key: 'name', header: t('admin.form.nameEn'),
              render: (p) => (
                <span className="cell-main">
                  <strong>{loc(p, 'name', lang)}</strong>
                  <span className="muted">{loc(placeById[p.placeId], 'name', lang) || '—'} · {t(`categories.${p.category}`)}{p.size ? ` · ${p.size}` : ''}</span>
                </span>
              ),
            },
            { key: 'price', header: t('admin.form.price'), render: (p) => formatPrice(p.price, lang) || <span className="muted">{t('product.priceUnknown')}</span> },
            {
              key: 'avail', header: t('admin.form.availability'),
              render: (p) => (
                <select className="input select input-sm" value={p.availability || 'unknown'} onChange={(e) => quick(p, { availability: e.target.value })} aria-label={t('admin.availabilityFor', { name: p.nameEn })}>
                  {AVAILABILITY.map((a) => <option key={a} value={a}>{t(`availability.${a}`)}</option>)}
                </select>
              ),
            },
            {
              key: 'vis', header: t('admin.form.visibility'),
              render: (p) =>
                p.isArchived ? <span className="status status-closed">{t('admin.archivedLabel')}</span> : (
                  <button type="button" className={`pill pill-sm ${p.isPublished ? 'is-active' : ''}`} aria-pressed={p.isPublished} onClick={() => quick(p, { isPublished: !p.isPublished })}>
                    {p.isPublished ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />} {p.isPublished ? t('admin.published') : t('admin.unpublished')}
                  </button>
                ),
            },
            {
              key: 'actions', header: t('common.actions'), className: 'col-actions',
              render: (p) => (
                <span className="btn-row">
                  <button type="button" className="icon-btn" onClick={() => setParam('edit', p.id)} aria-label={t('admin.editItem', { name: p.nameEn })}><Pencil size={16} aria-hidden="true" /></button>
                  {p.isArchived ? (
                    <button type="button" className="icon-btn" onClick={() => setProductArchived(p, false).then(() => reload('products', 'places')).then(() => showToast({ type: 'success', message: t('admin.restored') })).catch((e) => showToast({ type: 'error', message: t(errorKey(e)) }))} aria-label={t('admin.restoreItem', { name: p.nameEn })}><ArchiveRestore size={16} aria-hidden="true" /></button>
                  ) : (
                    <button type="button" className="icon-btn" onClick={() => setConfirm({ type: 'archive', product: p })} aria-label={t('admin.archiveItem', { name: p.nameEn })}><Archive size={16} aria-hidden="true" /></button>
                  )}
                  <button type="button" className="icon-btn text-danger" onClick={() => setConfirm({ type: 'delete', product: p })} aria-label={t('admin.deleteItem', { name: p.nameEn })}><Trash2 size={16} aria-hidden="true" /></button>
                </span>
              ),
            },
          ]}
        />
      </section>

      <Modal open={Boolean(editing)} onClose={() => setParam('edit', null)} title={editing?.id ? t('admin.editProduct') : t('admin.addProduct')} size="lg">
        {editing && (
          <ProductForm key={editId} initial={editing.id ? editing : null} places={sortedPlaces} defaultPlace={placeFilter} onSave={save} onCancel={() => setParam('edit', null)} busy={busy} progress={progress} />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.type === 'delete' ? t('admin.confirmDeleteTitle') : t('admin.confirmArchiveTitle')}
        message={confirm?.type === 'delete' ? t('admin.confirmDeleteProduct', { name: confirm?.product.nameEn }) : t('admin.confirmArchiveProduct', { name: confirm?.product.nameEn })}
        confirmLabel={confirm?.type === 'delete' ? t('common.delete') : t('admin.archive')}
        busy={busy}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
