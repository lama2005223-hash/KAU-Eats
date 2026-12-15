/** Formatting and localisation helpers. */

export function isKnownPrice(price) {
  return typeof price === 'number' && Number.isFinite(price);
}

export function formatPrice(price, lang = 'en') {
  if (!isKnownPrice(price)) return null;
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-SA', {
    style: 'currency',
    currency: 'SAR',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);
}

/** Pick the localised value of a bilingual field (falls back to English). */
export function loc(obj, base, lang) {
  if (!obj) return '';
  if (lang === 'ar' && obj[`${base}Ar`]) return obj[`${base}Ar`];
  return obj[`${base}En`] || obj[`${base}Ar`] || '';
}

/** Convert Firestore Timestamp | Date | number | ISO string into a Date (or null). */
export function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'object' && typeof value.seconds === 'number') return new Date(value.seconds * 1000);
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value, lang = 'en', opts = { year: 'numeric', month: 'short', day: 'numeric' }) {
  const d = toDate(value);
  if (!d) return null;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-GB', opts).format(d);
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

export const favoriteDocId = (itemType, itemId) => `${itemType}_${itemId}`;
export const reviewDocId = (userId, placeId) => `${userId}_${placeId}`;

/** Minimum known menu price of a place (null when no prices are known). */
export function minKnownPrice(products = []) {
  const prices = products.map((p) => p.price).filter(isKnownPrice);
  return prices.length ? Math.min(...prices) : null;
}
