import { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Modal from './Modal.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

/** Thumbnails of the original photographed menu, opening a zoomable multi-image viewer. */
export default function MenuImageViewer({ images = [], placeName, demo = false }) {
  const { t } = useTranslation();
  const { isRtl } = useLanguage();
  const [index, setIndex] = useState(null);
  const [zoom, setZoom] = useState(1);
  const open = index !== null;

  if (!images.length) {
    return (
      <p className="muted with-icon">
        <FileText size={18} aria-hidden="true" /> {t('place.noMenuImages')}
      </p>
    );
  }

  const go = (delta) => {
    setZoom(1);
    setIndex((i) => (i + delta + images.length) % images.length);
  };
  const Prev = isRtl ? ChevronRight : ChevronLeft;
  const Next = isRtl ? ChevronLeft : ChevronRight;

  return (
    <>
      <ul className="menu-thumbs">
        {images.map((src, i) => (
          <li key={src + i}>
            <button type="button" className="menu-thumb" onClick={() => { setZoom(1); setIndex(i); }}>
              <img src={src} alt={t('place.menuImageAlt', { name: placeName, index: i + 1 })} loading="lazy" />
              {demo && <span className="demo-badge">{t('demo.imageBadge')}</span>}
              <span className="menu-thumb-label">
                <ZoomIn size={16} aria-hidden="true" /> {t('place.openMenu')}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Modal open={open} onClose={() => setIndex(null)} title={t('place.originalMenu')} size="xl" className="viewer-modal">
        {open && (
          <div className="viewer">
            <div className="viewer-toolbar">
              <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1} aria-label={t('place.zoomOut')}>
                <ZoomOut size={20} aria-hidden="true" />
              </button>
              <span aria-live="polite">{Math.round(zoom * 100)}%</span>
              <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} disabled={zoom >= 3} aria-label={t('place.zoomIn')}>
                <ZoomIn size={20} aria-hidden="true" />
              </button>
              {images.length > 1 && (
                <span className="muted">
                  {t('place.imageOf', { current: index + 1, total: images.length })}
                </span>
              )}
            </div>
            <div className="viewer-stage" tabIndex={0} aria-label={t('place.menuImageAlt', { name: placeName, index: index + 1 })}>
              <img
                src={images[index]}
                alt={t('place.menuImageAlt', { name: placeName, index: index + 1 })}
                style={{ transform: `scale(${zoom})` }}
              />
            </div>
            {images.length > 1 && (
              <div className="viewer-nav">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => go(-1)}>
                  <Prev size={16} aria-hidden="true" /> {t('common.previous')}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => go(1)}>
                  {t('common.next')} <Next size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
