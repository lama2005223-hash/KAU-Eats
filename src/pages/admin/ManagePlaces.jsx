import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Archive, ArchiveRestore, Trash2, Eye, EyeOff, Star, ExternalLink, Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from './AdminLayout.jsx';
import PlaceForm from './PlaceForm.jsx';
import Modal, { ConfirmDialog } from '../../components/common/Modal.jsx';
import AdminTable from '../../components/admin/AdminTable.jsx';
import FormInput from '../../components/common/FormInput.jsx';
import StatusPill from '../../components/places/StatusPill.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  buildPlaceDoc, createPlace, updatePlace, archivePlace, restorePlace, deletePlace, patchPlace, saveBuilding, deleteBuilding,
} from '../../services/placesService.js';
import { uploadImage, deleteImageByUrl } from '../../services/storageService.js';
import { errorKey } from '../../utils/errors.js';
import { loc } from '../../utils/format.js';
import { zoneLabel } from '../../utils/labels.js';
import { ZONES } from '../../utils/constants.js';

/** Upload a list of files sequentially, reporting overall progress. */
async function uploadAll(folder, files, onProgress) {
  const urls = [];
  for (let i = 0; i < files.length; i += 1) {
    urls.push(await uploadImage(folder, files[i], (p) => onProgress(Math.round(((i + p / 100) / files.length) * 100))));
  }
  return urls;
}

function BuildingsPanel() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { buildings, places, reload } = useAdmin();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(null); // null | {} | building
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const open = (b) => {
    setEditing(b || {});
    setError('');
    setForm({
      nameEn: b?.nameEn || '', nameAr: b?.nameAr || '', buildingNumber: b?.buildingNumber || '', zone: b?.zone || '',
      latitude: b?.latitude ?? '', longitude: b?.longitude ?? '', descriptionEn: b?.descriptionEn || '', descriptionAr: b?.descriptionAr || '', isDemo: b?.isDemo || false,
    });
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (!form.nameEn.trim()) return setError('validation.required');
    setBusy(true);
    try {
      await saveBuilding(editing.id, form);
      await reload('buildings');
      setEditing(null);
      showToast({ type: 'success', message: t('admin.saved') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (places.some((p) => p.buildingId === toDelete.id)) {
      showToast({ type: 'error', message: t('admin.buildingInUse') });
      setToDelete(null);
      return;
    }
    setBusy(true);
    try {
      await deleteBuilding(toDelete.id);
      await reload('buildings');
      showToast({ type: 'success', message: t('admin.deleted') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <section className="section-card" aria-labelledby="bld-heading">
      <div className="section-head">
        <h2 id="bld-heading" className="section-title with-icon"><Building2 size={20} aria-hidden="true" /> {t('admin.buildings')}</h2>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => open(null)}><Plus size={15} aria-hidden="true" /> {t('admin.addBuilding')}</button>
      </div>
      <AdminTable
        rows={buildings}
        caption={t('admin.buildings')}
        searchText={(b) => `${b.nameEn} ${b.nameAr} ${b.buildingNumber}`}
        columns={[
          { key: 'name', header: t('admin.form.nameEn'), render: (b) => loc(b, 'name', lang) },
          { key: 'num', header: t('admin.form.buildingNumber'), render: (b) => b.buildingNumber || '—' },
          { key: 'zone', header: t('admin.form.zone'), render: (b) => zoneLabel(b.zone, lang) || '—' },
          { key: 'coords', header: t('admin.coords'), render: (b) => (typeof b.latitude === 'number' ? `${b.latitude.toFixed(5)}, ${b.longitude.toFixed(5)}` : '—') },
          {
            key: 'actions', header: t('common.actions'), className: 'col-actions',
            render: (b) => (
              <span className="btn-row">
                <button type="button" className="icon-btn" onClick={() => open(b)} aria-label={t('admin.editItem', { name: b.nameEn })}><Pencil size={16} aria-hidden="true" /></button>
                <button type="button" className="icon-btn text-danger" onClick={() => setToDelete(b)} aria-label={t('admin.deleteItem', { name: b.nameEn })}><Trash2 size={16} aria-hidden="true" /></button>
              </span>
            ),
          },
        ]}
      />
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? t('admin.editBuilding') : t('admin.addBuilding')}>
        <form onSubmit={save} noValidate className="admin-form">
          <div className="form-grid-2">
            <FormInput label={t('admin.form.nameEn')} name="nameEn" value={form.nameEn} onChange={set('nameEn')} error={error} required />
            <FormInput label={t('admin.form.nameAr')} name="nameAr" value={form.nameAr} onChange={set('nameAr')} dir="rtl" lang="ar" />
            <FormInput label={t('admin.form.buildingNumber')} name="buildingNumber" value={form.buildingNumber} onChange={set('buildingNumber')} />
            <FormInput as="select" label={t('admin.form.zone')} name="zone" value={form.zone} onChange={set('zone')}>
              <option value="">{t('admin.form.noZone')}</option>
              {ZONES.map((z) => <option key={z.id} value={z.id}>{lang === 'ar' ? z.ar : z.en}</option>)}
            </FormInput>
            <FormInput label={t('admin.form.latitude')} name="latitude" inputMode="decimal" value={form.latitude} onChange={set('latitude')} hint={t('admin.form.coordinatesHint')} />
            <FormInput label={t('admin.form.longitude')} name="longitude" inputMode="decimal" value={form.longitude} onChange={set('longitude')} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={Boolean(toDelete)} title={t('admin.confirmDeleteTitle')} message={t('admin.confirmDeleteBuilding', { name: toDelete?.nameEn })}
        confirmLabel={t('common.delete')} busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </section>
  );
}

export default function ManagePlaces() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { places, products, buildings, reload } = useAdmin();
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('active');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({});
  const [confirm, setConfirm] = useState(null); // { type: 'archive' | 'delete', place }

  const editId = params.get('edit');
  const editing = editId === 'new' ? {} : editId ? places.find((p) => p.id === editId) : null;
  const closeForm = () => {
    const next = new URLSearchParams(params);
    next.delete('edit');
    setParams(next, { replace: true });
  };

  const rows = useMemo(
    () => places.filter((p) => (filter === 'archived' ? p.isArchived : filter === 'all' ? true : !p.isArchived)),
    [places, filter],
  );

  const save = async ({ form, files }) => {
    setBusy(true);
    const isNew = !editing?.id;
    const before = editing || {};
    try {
      let id = editing?.id;
      if (isNew) id = await createPlace(buildPlaceDoc({ ...form, imageUrl: null, locationImageUrl: null, menuImageUrls: [] }, buildings));
      const imageUrl = files.image ? await uploadImage(`places/${id}`, files.image, (p) => setProgress((s) => ({ ...s, image: p }))) : form.imageUrl;
      const locationImageUrl = files.location ? await uploadImage(`places/${id}`, files.location, (p) => setProgress((s) => ({ ...s, location: p }))) : form.locationImageUrl;
      const newMenus = files.menuNew.length ? await uploadAll(`menus/${id}`, files.menuNew, (p) => setProgress((s) => ({ ...s, menu: p }))) : [];
      const menuImageUrls = [...form.menuImageUrls, ...newMenus];
      const menuChanged = JSON.stringify(menuImageUrls) !== JSON.stringify(before.menuImageUrls || []);
      const docData = buildPlaceDoc({ ...form, imageUrl, locationImageUrl, menuImageUrls }, buildings);
      await updatePlace(id, docData, { menuChanged: !isNew && menuChanged });

      // Clean up images that were replaced or removed (only files in our Storage bucket).
      const oldUrls = [before.imageUrl, before.locationImageUrl, ...(before.menuImageUrls || [])].filter(Boolean);
      const keep = new Set([imageUrl, locationImageUrl, ...menuImageUrls]);
      await Promise.all(oldUrls.filter((u) => !keep.has(u)).map((u) => deleteImageByUrl(u).catch(() => {})));

      await reload('places');
      closeForm();
      showToast({ type: 'success', message: t(isNew ? 'admin.placeCreated' : 'admin.saved') });
    } catch (err) {
      showToast({ type: 'error', message: t(err.code?.startsWith('validation.') ? err.code : errorKey(err)) });
    } finally {
      setBusy(false);
      setProgress({});
    }
  };

  const toggle = async (place, field) => {
    try {
      await patchPlace(place.id, { [field]: !place[field] });
      await reload('places');
      showToast({ type: 'success', message: t('admin.saved') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    }
  };

  const runConfirm = async () => {
    const { type, place } = confirm;
    setBusy(true);
    try {
      if (type === 'archive') await archivePlace(place.id, products);
      if (type === 'delete') {
        await deletePlace(place.id, products);
        const urls = [place.imageUrl, place.locationImageUrl, ...(place.menuImageUrls || [])].filter(Boolean);
        await Promise.all(urls.map((u) => deleteImageByUrl(u).catch(() => {})));
      }
      await reload('places', 'products');
      showToast({ type: 'success', message: t(type === 'archive' ? 'admin.archived' : 'admin.deleted') });
    } catch (err) {
      showToast({ type: 'error', message: err.code === 'kau/place-has-products' ? t('admin.placeHasProducts') : t(errorKey(err)) });
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const restore = async (place) => {
    try {
      await restorePlace(place.id);
      await reload('places');
      showToast({ type: 'success', message: t('admin.restored') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    }
  };

  const productCount = (id) => products.filter((p) => p.placeId === id).length;

  return (
    <>
      <header className="page-head page-head-row">
        <div>
          <h1 className="page-title">{t('admin.nav.places')}</h1>
          <p className="page-sub">{t('admin.placesSub')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setParams({ edit: 'new' })}>
          <Plus size={16} aria-hidden="true" /> {t('admin.addPlace')}
        </button>
      </header>

      <section className="section-card">
        <AdminTable
          rows={rows}
          caption={t('admin.nav.places')}
          searchText={(p) => `${p.nameEn} ${p.nameAr} ${p.buildingNameEn} ${p.category}`}
          filters={
            <select className="input select input-sm" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={t('admin.filter')}>
              <option value="active">{t('admin.filterActive')}</option>
              <option value="archived">{t('admin.filterArchived')}</option>
              <option value="all">{t('admin.filterAll')}</option>
            </select>
          }
          columns={[
            {
              key: 'name', header: t('admin.form.nameEn'),
              render: (p) => (
                <span className="cell-main">
                  <strong>{loc(p, 'name', lang)}</strong>
                  <span className="muted">{t(`categories.${p.category}`)} · {t('admin.productsN', { count: productCount(p.id) })}</span>
                  {p.isDemo && <span className="chip chip-warn chip-xs">{t('demo.placeBadge')}</span>}
                </span>
              ),
            },
            { key: 'loc', header: t('admin.form.location'), render: (p) => [loc(p, 'buildingName', lang), zoneLabel(p.zone, lang)].filter(Boolean).join(' · ') || '—' },
            { key: 'status', header: t('admin.form.operatingStatus'), render: (p) => <StatusPill status={p.operatingStatus} /> },
            {
              key: 'vis', header: t('admin.form.visibility'),
              render: (p) =>
                p.isArchived ? <span className="status status-closed">{t('admin.archivedLabel')}</span> : (
                  <span className="btn-row">
                    <button type="button" className={`pill pill-sm ${p.isPublished ? 'is-active' : ''}`} aria-pressed={p.isPublished} onClick={() => toggle(p, 'isPublished')}>
                      {p.isPublished ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />} {p.isPublished ? t('admin.published') : t('admin.unpublished')}
                    </button>
                    <button type="button" className={`pill pill-sm ${p.isFeatured ? 'is-active' : ''}`} aria-pressed={p.isFeatured} onClick={() => toggle(p, 'isFeatured')}>
                      <Star size={14} aria-hidden="true" /> {t('admin.featured')}
                    </button>
                  </span>
                ),
            },
            {
              key: 'actions', header: t('common.actions'), className: 'col-actions',
              render: (p) => (
                <span className="btn-row">
                  {p.isPublished && <Link to={`/places/${p.id}`} className="icon-btn" aria-label={t('admin.viewPublic', { name: p.nameEn })}><ExternalLink size={16} aria-hidden="true" /></Link>}
                  <button type="button" className="icon-btn" onClick={() => setParams({ edit: p.id })} aria-label={t('admin.editItem', { name: p.nameEn })}><Pencil size={16} aria-hidden="true" /></button>
                  {p.isArchived ? (
                    <button type="button" className="icon-btn" onClick={() => restore(p)} aria-label={t('admin.restoreItem', { name: p.nameEn })}><ArchiveRestore size={16} aria-hidden="true" /></button>
                  ) : (
                    <button type="button" className="icon-btn" onClick={() => setConfirm({ type: 'archive', place: p })} aria-label={t('admin.archiveItem', { name: p.nameEn })}><Archive size={16} aria-hidden="true" /></button>
                  )}
                  <button type="button" className="icon-btn text-danger" onClick={() => setConfirm({ type: 'delete', place: p })} aria-label={t('admin.deleteItem', { name: p.nameEn })}><Trash2 size={16} aria-hidden="true" /></button>
                </span>
              ),
            },
          ]}
        />
      </section>

      <BuildingsPanel />

      <Modal open={Boolean(editing)} onClose={closeForm} title={editing?.id ? t('admin.editPlace') : t('admin.addPlace')} size="lg">
        {editing && <PlaceForm key={editId} initial={editing.id ? editing : null} buildings={buildings} onSave={save} onCancel={closeForm} busy={busy} progress={progress} />}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.type === 'delete' ? t('admin.confirmDeleteTitle') : t('admin.confirmArchiveTitle')}
        message={confirm?.type === 'delete' ? t('admin.confirmDeletePlace', { name: confirm?.place.nameEn }) : t('admin.confirmArchivePlace', { name: confirm?.place.nameEn })}
        confirmLabel={confirm?.type === 'delete' ? t('common.delete') : t('admin.archive')}
        busy={busy}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
