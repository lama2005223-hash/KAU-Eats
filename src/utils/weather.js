import { WEATHER_THRESHOLDS } from './constants.js';
import { normalizeText } from './normalize.js';

/** 'hot' (≥ hot), 'mild' (≥ mild and < hot), 'cool' (< mild). Null for unknown temperatures. */
export function classifyTemperature(temp, thresholds = WEATHER_THRESHOLDS) {
  if (typeof temp !== 'number' || Number.isNaN(temp)) return null;
  if (temp >= thresholds.hot) return 'hot';
  if (temp >= thresholds.mild) return 'mild';
  return 'cool';
}

const COLD_WORDS = ['iced', 'ice', 'cold', 'frozen', 'smoothie', 'shake', 'milkshake', 'juice', 'مثلج', 'بارد', 'ايس', 'سموذي', 'شيك', 'عصير'];

/** Infer whether a drink is served cold or hot. Returns 'cold' | 'hot' | null (not a drink). */
export function servingTemperature(product) {
  if (!product) return null;
  if (product.category === 'coldDrinks') return 'cold';
  if (product.category === 'hotDrinks') return 'hot';
  if (product.category === 'coffee' || product.category === 'matcha') {
    const text = normalizeText([product.nameEn, product.nameAr, ...(product.searchAliases || [])].join(' '));
    return COLD_WORDS.some((w) => text.includes(normalizeText(w))) ? 'cold' : 'hot';
  }
  return null;
}

/** Choose products that suit the weather band. Only available or unknown-availability items. */
export function recommendForWeather(products, band, limit = 4) {
  if (!band) return [];
  const usable = products.filter((p) => p.availability !== 'unavailable');
  let matches;
  if (band === 'hot') matches = usable.filter((p) => servingTemperature(p) === 'cold');
  else if (band === 'cool') matches = usable.filter((p) => servingTemperature(p) === 'hot');
  else {
    matches = usable.filter(
      (p) => ['snacks', 'sandwiches', 'desserts'].includes(p.category) || servingTemperature(p) !== null,
    );
  }
  // Prefer matcha & coffee for variety, then by name — deterministic for testing.
  const rank = (p) => (p.category === 'matcha' ? 0 : p.category === 'coffee' ? 1 : 2);
  const seen = new Set();
  return matches
    .sort((a, b) => rank(a) - rank(b) || (a.nameEn || '').localeCompare(b.nameEn || ''))
    .filter((p) => {
      const key = normalizeText(p.nameEn);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}

/** Search keyword to send users to Explore for more of the recommended type. */
export function weatherSearchTerm(band) {
  return band === 'hot' ? 'iced' : band === 'cool' ? 'hot' : 'snacks';
}
