import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../context/DataContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { readLocalRaw, writeLocalRaw } from '../../utils/storage.js';
import { rankPlacesNearBuilding } from '../../utils/geo.js';
import { loc } from '../../utils/format.js';
import { zoneLabel } from '../../utils/labels.js';
import StatusPill from './StatusPill.jsx';

const TIER_KEYS = ['near.sameBuilding', 'near.sameZone', 'near.elsewhere'];

/**
 * "Find food near my building": the user picks a building (no GPS tracking).
 * Results are grouped by same building → same zone → elsewhere. A straight-line
 * distance is shown only when both points have verified coordinates; we never
 * show walking times.
 */
export default function NearBuilding({ limit = 6 }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { buildings, places } = useData();
  const [buildingId, setBuildingId] = useState(() => readLocalRaw('myBuilding', ''));
  const building = buildings.find((b) => b.id === buildingId) || null;
  const ranked = useMemo(() => rankPlacesNearBuilding(places, building).slice(0, limit), [places, building, limit]);

  const choose = (id) => {
    setBuildingId(id);
    writeLocalRaw('myBuilding', id);
  };

  return (
    <section className="near-card" aria-labelledby="near-heading">
      <div className="near-head">
        <span className="near-icon" aria-hidden="true">
          <Building2 size={24} />
        </span>
        <div>
          <h2 id="near-heading" className="section-title">
            {t('near.title')}
          </h2>
          <p className="muted">{t('near.subtitle')}</p>
        </div>
      </div>
      <label className="near-select">
        <span className="field-label">{t('near.selectLabel')}</span>
        <select className="input select" value={buildingId} onChange={(e) => choose(e.target.value)}>
          <option value="">{t('near.choose')}</option>
          {buildings.map((b) => (
            <option key={b.id} value={b.id}>
              {loc(b, 'name', lang)}
              {b.zone ? ` — ${zoneLabel(b.zone, lang)}` : ''}
            </option>
          ))}
        </select>
      </label>

      {building && (
        <>
          {ranked.length === 0 ? (
            <p className="muted">{t('near.none')}</p>
          ) : (
            <ol className="near-list">
              {ranked.map(({ place, tier, distance }) => (
                <li key={place.id} className="near-item">
                  <div>
                    <Link to={`/places/${place.id}`} className="near-name">
                      {loc(place, 'name', lang)}
                    </Link>
                    <p className="near-meta">
                      <span className={`chip chip-xs tier-${tier}`}>{t(TIER_KEYS[tier])}</span>
                      <span>{t(`categories.${place.category}`)}</span>
                      <StatusPill status={place.operatingStatus} />
                    </p>
                  </div>
                  <div className="near-right">
                    {distance !== null ? (
                      <span className="near-distance" title={t('near.straightLineHint')}>
                        {t('near.approxDistance', { meters: Math.round(distance) })}
                      </span>
                    ) : null}
                    <Link to={`/places/${place.id}#location`} className="btn btn-ghost btn-sm">
                      <Navigation size={15} aria-hidden="true" /> {t('near.location')}
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <p className="fine-print">{t('near.disclaimer')}</p>
        </>
      )}
    </section>
  );
}
