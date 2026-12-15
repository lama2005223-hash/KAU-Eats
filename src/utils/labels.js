import { ZONES } from './constants.js';
import { loc } from './format.js';

export function zoneLabel(zoneId, lang) {
  const z = ZONES.find((x) => x.id === zoneId);
  if (!z) return zoneId || '';
  return lang === 'ar' ? z.ar : z.en;
}

/** "Demo Building A · Zone 1" style location label. */
export function placeLocation(place, lang) {
  const building = loc(place, 'buildingName', lang);
  const zone = zoneLabel(place.zone, lang);
  return [building, zone].filter(Boolean).join(' · ');
}
