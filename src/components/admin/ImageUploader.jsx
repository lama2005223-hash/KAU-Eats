import { useEffect, useId, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { validateImageFile } from '../../utils/validation.js';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_MB } from '../../utils/constants.js';

/** Static project images live under /public/images (free, no Firebase Storage needed). */
export function isValidImagePath(v) {
  return typeof v === 'string' && (/^\/images\/[\w\-./]+\.(jpe?g|png|webp|gif|svg)$/i.test(v) || /^https:\/\/\S+$/i.test(v));
}

/**
 * Pick one image: validates type/size before upload, shows a preview of the new
 * file (or the current URL) and upload progress. The actual upload happens on save.
 */
export default function ImageUploader({ label, file, onFile, currentUrl, onRemoveCurrent, progress, optional = false, onPathChange }) {
  const { t } = useTranslation();
  const id = useId();
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const problem = validateImageFile(f);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    onFile(f);
  };

  const shown = preview || currentUrl;
  return (
    <div className={`field uploader ${error ? 'field-error' : ''}`}>
      <span className="field-label" id={`${id}-label`}>
        {label} {optional && <span className="muted">({t('common.optional')})</span>}
      </span>
      <div className="uploader-body">
        {shown ? (
          <img src={shown} alt={t('admin.imagePreview')} className="uploader-preview" />
        ) : (
          <div className="uploader-empty" aria-hidden="true"><ImagePlus size={24} /></div>
        )}
        <div className="uploader-controls">
          <label htmlFor={id} className="btn btn-outline btn-sm">
            <ImagePlus size={15} aria-hidden="true" /> {shown ? t('admin.replaceImage') : t('admin.chooseImage')}
          </label>
          <input id={id} type="file" accept={ALLOWED_IMAGE_TYPES.join(',')} className="visually-hidden" onChange={pick} aria-labelledby={`${id}-label`} />
          {(file || (currentUrl && onRemoveCurrent)) && (
            <button
              type="button"
              className="btn btn-ghost btn-sm text-danger"
              onClick={() => (file ? onFile(null) : onRemoveCurrent())}
            >
              <Trash2 size={15} aria-hidden="true" /> {t('admin.removeImage')}
            </button>
          )}
          <p className="field-hint">{t('admin.imageRules', { mb: MAX_IMAGE_MB })}</p>
          {onPathChange && !file && (
            <>
              <label htmlFor={`${id}-path`} className="field-hint">{t('admin.imagePathLabel')}</label>
              <input
                id={`${id}-path`}
                type="text"
                dir="ltr"
                className="input"
                placeholder="/images/places/place-cafe-01.jpg"
                value={currentUrl || ''}
                onChange={(e) => onPathChange(e.target.value.trim() || null)}
              />
              {currentUrl && !isValidImagePath(currentUrl) && (
                <p className="field-error-text" role="alert">{t('admin.imagePathInvalid')}</p>
              )}
            </>
          )}
          {typeof progress === 'number' && (
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={t('admin.uploading')}>
              <span style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      </div>
      {error && <p className="field-error-text" role="alert">{t(error)}</p>}
    </div>
  );
}
