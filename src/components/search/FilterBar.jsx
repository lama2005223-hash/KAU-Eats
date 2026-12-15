import { useTranslation } from 'react-i18next';
import { ZONES } from '../../utils/constants.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { loc } from '../../utils/format.js';

/** Pill-shaped segmented filter (radio-group semantics). */
export function PillGroup({ label, options, value, onChange }) {
  return (
    <div className="pill-group" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`pill ${value === o.value ? 'is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.icon && <o.icon size={16} aria-hidden="true" />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SortDropdown({ value, onChange, mode }) {
  const { t } = useTranslation();
  return (
    <label className="sort-select">
      <span className="field-label-inline">{t('explore.sortBy')}</span>
      <select className="input select input-sm" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="relevance">{t('explore.sort.relevance')}</option>
        <option value="alpha">{t('explore.sort.alpha')}</option>
        <option value="priceAsc">{mode === 'places' ? t('explore.sort.priceAscPlaces') : t('explore.sort.priceAsc')}</option>
        <option value="priceDesc">{mode === 'places' ? t('explore.sort.priceDescPlaces') : t('explore.sort.priceDesc')}</option>
        <option value="popular">{t('explore.sort.popular')}</option>
      </select>
    </label>
  );
}

export function LocationFilters({ buildings, building, zone, onBuilding, onZone }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const visibleBuildings = zone ? buildings.filter((b) => b.zone === zone) : buildings;
  return (
    <div className="location-filters">
      <label className="sort-select">
        <span className="field-label-inline">{t('explore.zone')}</span>
        <select className="input select input-sm" value={zone} onChange={(e) => onZone(e.target.value)}>
          <option value="">{t('explore.allZones')}</option>
          {ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {lang === 'ar' ? z.ar : z.en}
            </option>
          ))}
        </select>
      </label>
      <label className="sort-select">
        <span className="field-label-inline">{t('explore.building')}</span>
        <select className="input select input-sm" value={building} onChange={(e) => onBuilding(e.target.value)}>
          <option value="">{t('explore.allBuildings')}</option>
          {visibleBuildings.map((b) => (
            <option key={b.id} value={b.id}>
              {loc(b, 'name', lang)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
