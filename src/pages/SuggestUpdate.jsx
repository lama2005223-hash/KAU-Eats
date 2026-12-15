import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { createSuggestion } from '../services/suggestionsService.js';
import { uploadImage, deleteImageByUrl } from '../services/storageService.js';
import { validateSuggestion } from '../utils/validation.js';
import { errorKey } from '../utils/errors.js';
import { loc } from '../utils/format.js';
import { CORRECTION_TYPES, SUGGESTION_MAX_LENGTH } from '../utils/constants.js';
import FormInput from '../components/common/FormInput.jsx';
import ImageUploader from '../components/admin/ImageUploader.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { LoadingSpinner } from '../components/common/States.jsx';

export default function SuggestUpdate() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, displayName } = useAuth();
  const { places, productsByPlace, loading } = useData();
  const { showToast } = useToast();
  useDocumentTitle(t('suggest.title'));

  const [form, setForm] = useState({
    placeId: params.get('place') || '',
    productId: params.get('product') || '',
    correctionType: '',
    description: '',
  });
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const sortedPlaces = useMemo(() => [...places].sort((a, b) => loc(a, 'name', lang).localeCompare(loc(b, 'name', lang), lang)), [places, lang]);
  const placeProducts = productsByPlace[form.placeId] || [];
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value, ...(k === 'placeId' ? { productId: '' } : {}) }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateSuggestion(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    let imageUrl = null;
    try {
      if (file) imageUrl = await uploadImage(`suggestions/${user.uid}`, file, setProgress);
      await createSuggestion({ uid: user.uid, userDisplayName: displayName, ...form, supportingImageUrl: imageUrl });
      showToast({ type: 'success', message: t('suggest.submitted') });
      navigate('/profile');
    } catch (err) {
      if (imageUrl) deleteImageByUrl(imageUrl).catch(() => {}); // clean up the orphaned upload
      showToast({ type: 'error', message: t(err.code?.startsWith('validation.') ? err.code : errorKey(err)) });
      setBusy(false);
      setProgress(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container page narrow">
      <header className="page-head">
        <h1 className="page-title">{t('suggest.title')}</h1>
        <p className="page-sub">{t('suggest.subtitle')}</p>
      </header>
      <form className="section-card form-grid" onSubmit={submit} noValidate>
        <FormInput as="select" label={t('suggest.place')} name="placeId" value={form.placeId} onChange={set('placeId')} error={errors.placeId} required>
          <option value="">{t('suggest.choosePlace')}</option>
          {sortedPlaces.map((p) => (
            <option key={p.id} value={p.id}>{loc(p, 'name', lang)}</option>
          ))}
        </FormInput>
        <FormInput as="select" label={t('suggest.product')} name="productId" value={form.productId} onChange={set('productId')} disabled={!form.placeId} hint={t('suggest.productHint')}>
          <option value="">{t('suggest.noProduct')}</option>
          {placeProducts.map((p) => (
            <option key={p.id} value={p.id}>{loc(p, 'name', lang)}</option>
          ))}
        </FormInput>
        <FormInput as="select" label={t('suggest.type')} name="correctionType" value={form.correctionType} onChange={set('correctionType')} error={errors.correctionType} required>
          <option value="">{t('suggest.chooseType')}</option>
          {CORRECTION_TYPES.map((c) => (
            <option key={c} value={c}>{t(`suggest.types.${c}`)}</option>
          ))}
        </FormInput>
        <FormInput
          as="textarea"
          rows={5}
          label={t('suggest.description')}
          name="description"
          value={form.description}
          maxLength={SUGGESTION_MAX_LENGTH}
          onChange={set('description')}
          error={errors.description}
          hint={t('suggest.descriptionHint', { count: form.description.length, max: SUGGESTION_MAX_LENGTH })}
          required
        />
        <ImageUploader label={t('suggest.image')} file={file} onFile={setFile} progress={progress} optional />
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>{t('common.cancel')}</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.sending') : t('suggest.submit')}</button>
        </div>
        <p className="fine-print">{t('suggest.reviewNote')}</p>
      </form>
    </div>
  );
}
