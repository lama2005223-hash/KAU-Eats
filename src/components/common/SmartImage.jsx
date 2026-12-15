import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Lazy-loaded image with a graceful placeholder when the URL is missing or fails.
 * `demo` adds a visible "Demo image" badge so placeholders are never mistaken
 * for verified campus photographs.
 */
export default function SmartImage({ src, alt, className = '', demo = false, placeholderLabel, eager = false }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`img-placeholder ${className}`} role="img" aria-label={placeholderLabel || t('common.noImage')}>
        <ImageOff size={28} aria-hidden="true" />
        <span>{placeholderLabel || t('common.noImage')}</span>
      </div>
    );
  }
  return (
    <div className={`img-frame ${className}`}>
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
      {demo && <span className="demo-badge">{t('demo.imageBadge')}</span>}
    </div>
  );
}
