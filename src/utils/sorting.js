import { isKnownPrice, minKnownPrice } from './format.js';

/**
 * Sort keys: 'alpha' | 'priceAsc' | 'priceDesc' | 'popular'.
 * Items with an unknown price always sort to the end for price sorts.
 * Popularity = number of users who saved the item (stats/{type_id}.favoriteCount).
 */
function byPrice(getPrice, dir) {
  return (a, b) => {
    const pa = getPrice(a);
    const pb = getPrice(b);
    const ka = isKnownPrice(pa);
    const kb = isKnownPrice(pb);
    if (!ka && !kb) return 0;
    if (!ka) return 1;
    if (!kb) return -1;
    return dir * (pa - pb);
  };
}

export function sortProducts(list, key, { lang = 'en', popularity = {} } = {}) {
  const name = (p) => (lang === 'ar' && p.nameAr) || p.nameEn || '';
  const arr = [...list];
  if (key === 'priceAsc') return arr.sort(byPrice((p) => p.price, 1));
  if (key === 'priceDesc') return arr.sort(byPrice((p) => p.price, -1));
  if (key === 'popular') {
    return arr.sort((a, b) => (popularity[`product_${b.id}`] || 0) - (popularity[`product_${a.id}`] || 0) || name(a).localeCompare(name(b), lang));
  }
  if (key === 'alpha') return arr.sort((a, b) => name(a).localeCompare(name(b), lang));
  return arr; // relevance (search order)
}

export function sortPlaces(list, key, { lang = 'en', popularity = {}, productsByPlace = {} } = {}) {
  const name = (p) => (lang === 'ar' && p.nameAr) || p.nameEn || '';
  const minPrice = (p) => minKnownPrice(productsByPlace[p.id] || []);
  const arr = [...list];
  if (key === 'priceAsc') return arr.sort(byPrice(minPrice, 1));
  if (key === 'priceDesc') return arr.sort(byPrice(minPrice, -1));
  if (key === 'popular') {
    return arr.sort((a, b) => (popularity[`place_${b.id}`] || 0) - (popularity[`place_${a.id}`] || 0) || name(a).localeCompare(name(b), lang));
  }
  if (key === 'alpha') return arr.sort((a, b) => name(a).localeCompare(name(b), lang));
  return arr;
}
