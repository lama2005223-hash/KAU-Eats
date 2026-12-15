import { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import FormInput from '../../components/common/FormInput.jsx';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import { PLACE_CATEGORIES, OPERATING_STATUS, ZONES, ALLOWED_IMAGE_TYPES } from '../../utils/constants.js';
import { validatePlaceForm, validateImageFile } from '../../utils/validation.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { loc } from '../../utils/format.js';

export const EMPTY_PLACE = {
  nameEn: '', nameAr: '', descriptionEn: '', descriptionAr: '', category: 'cafe', buildingId: '', zone: '', floor: '',
  directionsEn: '', directionsAr: '', landmarksEn: '', landmarksAr: '', latitude: '', longitude: '', coordinatesVerified: false,
  imageUrl: null, locationImageUrl: null, menuImageUrls: [], openingHours: '', operatingStatus: 'unknown',
  isFeatured: false, isPublished: false, isArchived: false, isDemo: false,
};

export function placeToForm(p) {
  if (!p) return { ...EMPTY_PLACE };
  const f = { ...EMPTY_PLACE };
  Object.keys(EMPTY_PLACE).forEach((k) => {
    const v = p[k];
    if (v === null || v === undefined) return;
    f[k] = typeof v === 'number' ? String(v) : v;
  });
  f.verifiedAt = p.verifiedAt ?? null;
  f.lastMenuUpdatedAt = p.lastMenuUpdatedAt ?? null;
  return f;
}

/**
 * Add/Edit place form. Image files are held locally and uploaded by the parent on save:
 * onSave({ form, files: { image, location, menuNew: File[] } }).
 */
export default function PlaceForm({ initial, buildings, onSave, onCancel, busy, progress }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const [form, setForm] = useState(() => placeToForm(initial));
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [locationFile, setLocationFile] = useState(null);
  const [menuFiles, setMenuFiles] = useState([]);
  const [menuError, setMenuError] = useState('');

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'buildingId') next.zone = buildings.find((b) => b.id === v)?.zone || f.zone;
      return next;
    });
  };

  const addMenuFiles = (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    const bad = files.map(validateImageFile).find(Boolean);
    if (bad) return setMenuError(bad);
    setMenuError('');
    setMenuFiles((m) => [...m, ...files].slice(0, 10 - form.menuImageUrls.length));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validatePlaceForm(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector('.modal [aria-invalid="true"]')?.focus();
      return;
    }
    onSave({ form, files: { image: imageFile, location: locationFile, menuNew: menuFiles } });
  };

  return (
    <form onSubmit={submit} noValidate className="admin-form">
      <fieldset>
        <legend>{t('admin.form.basics')}</legend>
        <div className="form-grid-2">
          <FormInput label={t('admin.form.nameEn')} name="nameEn" value={form.nameEn} onChange={set('nameEn')} error={errors.nameEn} required />
          <FormInput label={t('admin.form.nameAr')} name="nameAr" value={form.nameAr} onChange={set('nameAr')} dir="rtl" lang="ar" />
          <FormInput as="textarea" rows={2} label={t('admin.form.descriptionEn')} name="descriptionEn" value={form.descriptionEn} onChange={set('descriptionEn')} />
          <FormInput as="textarea" rows={2} label={t('admin.form.descriptionAr')} name="descriptionAr" value={form.descriptionAr} onChange={set('descriptionAr')} dir="rtl" lang="ar" />
          <FormInput as="select" label={t('admin.form.category')} name="category" value={form.category} onChange={set('category')} error={errors.category} required
            options={PLACE_CATEGORIES.map((c) => ({ value: c, label: t(`categories.${c}`) }))} />
          <FormInput as="select" label={t('admin.form.operatingStatus')} name="operatingStatus" value={form.operatingStatus} onChange={set('operatingStatus')}
            options={OPERATING_STATUS.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
          <FormInput label={t('admin.form.openingHours')} name="openingHours" value={form.openingHours} onChange={set('openingHours')} hint={t('admin.form.openingHoursHint')} />
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('admin.form.location')}</legend>
        <div className="form-grid-2">
          <FormInput as="select" label={t('admin.form.building')} name="buildingId" value={form.buildingId} onChange={set('buildingId')}>
            <option value="">{t('admin.form.noBuilding')}</option>
            {buildings.map((b) => <option key={b.id} value={b.id}>{loc(b, 'name', lang)}</option>)}
          </FormInput>
          <FormInput as="select" label={t('admin.form.zone')} name="zone" value={form.zone} onChange={set('zone')}>
            <option value="">{t('admin.form.noZone')}</option>
            {ZONES.map((z) => <option key={z.id} value={z.id}>{lang === 'ar' ? z.ar : z.en}</option>)}
          </FormInput>
          <FormInput label={t('admin.form.floor')} name="floor" value={form.floor} onChange={set('floor')} />
          <span />
          <FormInput as="textarea" rows={2} label={t('admin.form.directionsEn')} name="directionsEn" value={form.directionsEn} onChange={set('directionsEn')} />
          <FormInput as="textarea" rows={2} label={t('admin.form.directionsAr')} name="directionsAr" value={form.directionsAr} onChange={set('directionsAr')} dir="rtl" lang="ar" />
          <FormInput label={t('admin.form.landmarksEn')} name="landmarksEn" value={form.landmarksEn} onChange={set('landmarksEn')} />
          <FormInput label={t('admin.form.landmarksAr')} name="landmarksAr" value={form.landmarksAr} onChange={set('landmarksAr')} dir="rtl" lang="ar" />
          <FormInput label={t('admin.form.latitude')} name="latitude" inputMode="decimal" value={form.latitude} onChange={set('latitude')} error={errors.latitude} />
          <FormInput label={t('admin.form.longitude')} name="longitude" inputMode="decimal" value={form.longitude} onChange={set('longitude')} error={errors.longitude} />
        </div>
        <label className="checkbox">
          <input type="checkbox" checked={form.coordinatesVerified} onChange={set('coordinatesVerified')} /> {t('admin.form.coordinatesVerified')}
        </label>
        <p className="field-hint">{t('admin.form.coordinatesHint')}</p>
      </fieldset>

      <fieldset>
        <legend>{t('admin.form.images')}</legend>
        <div className="form-grid-2">
          <ImageUploader label={t('admin.form.placeImage')} file={imageFile} onFile={setImageFile} currentUrl={form.imageUrl}
            onRemoveCurrent={() => setForm((f) => ({ ...f, imageUrl: null }))} progress={progress?.image} optional
            onPathChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} />
          <ImageUploader label={t('admin.form.locationImage')} file={locationFile} onFile={setLocationFile} currentUrl={form.locationImageUrl}
            onRemoveCurrent={() => setForm((f) => ({ ...f, locationImageUrl: null }))} progress={progress?.location} optional
            onPathChange={(v) => setForm((f) => ({ ...f, locationImageUrl: v }))} />
        </div>
        <div className="field">
          <span className="field-label">{t('admin.form.menuImages')}</span>
          <ul className="menu-thumbs small">
            {form.menuImageUrls.map((url) => (
              <li key={url} className="thumb-edit">
                <img src={url} alt={t('admin.imagePreview')} />
                <button type="button" className="icon-btn icon-btn-sm" aria-label={t('admin.removeImage')}
                  onClick={() => setForm((f) => ({ ...f, menuImageUrls: f.menuImageUrls.filter((u) => u !== url) }))}>
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
            {menuFiles.map((file, i) => (
              <li key={file.name + i} className="thumb-edit is-new">
                <span className="thumb-new">{file.name}</span>
                <button type="button" className="icon-btn icon-btn-sm" aria-label={t('admin.removeImage')} onClick={() => setMenuFiles((m) => m.filter((_, j) => j !== i))}>
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <label className="btn btn-outline btn-sm">
            <ImagePlus size={15} aria-hidden="true" /> {t('admin.form.addMenuImages')}
            <input type="file" multiple accept={ALLOWED_IMAGE_TYPES.join(',')} className="visually-hidden" onChange={addMenuFiles} />
          </label>
          {typeof progress?.menu === 'number' && (
            <div className="progress" role="progressbar" aria-valuenow={progress.menu} aria-valuemin={0} aria-valuemax={100} aria-label={t('admin.uploading')}>
              <span style={{ width: `${progress.menu}%` }} />
            </div>
          )}
          {menuError && <p className="field-error-text" role="alert">{t(menuError)}</p>}
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('admin.form.visibility')}</legend>
        <label className="checkbox"><input type="checkbox" checked={form.isPublished} onChange={set('isPublished')} /> {t('admin.form.published')}</label>
        <label className="checkbox"><input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} /> {t('admin.form.featured')}</label>
        <label className="checkbox"><input type="checkbox" checked={form.isDemo} onChange={set('isDemo')} /> {t('admin.form.isDemo')}</label>
      </fieldset>

      <div className="modal-actions sticky-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
      </div>
    </form>
  );
}
