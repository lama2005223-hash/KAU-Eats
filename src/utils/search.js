import { normalizeText, tokenize } from './normalize.js';
import { CATEGORY_SYNONYMS, ZONES } from './constants.js';

/**
 * Client-side search over the cached, published dining dataset.
 * Firestore has no full-text search, and the dataset is small (~12 places),
 * so we build an in-memory index once per data load and query it on every
 * (debounced) keystroke without touching the network.
 */

const field = (text, weight) => ({ text: normalizeText(text), weight });

function categoryTerms(category) {
  return [category, ...(CATEGORY_SYNONYMS[category] || [])].map((t) => normalizeText(t));
}

function zoneTerms(zoneId) {
  const z = ZONES.find((x) => x.id === zoneId);
  return z ? [z.id, z.en, z.ar] : zoneId ? [zoneId] : [];
}

export function buildSearchIndex({ places = [], products = [] }) {
  const placeById = new Map(places.map((p) => [p.id, p]));
  const placeEntries = places.map((p) => ({
    type: 'place',
    id: p.id,
    item: p,
    fields: [
      field(p.nameEn, 10),
      field(p.nameAr, 10),
      ...categoryTerms(p.category).map((t) => ({ text: t, weight: 4 })),
      field(p.buildingNameEn, 3),
      field(p.buildingNameAr, 3),
      field(p.buildingId, 2),
      ...zoneTerms(p.zone).map((t) => field(t, 2)),
    ].filter((f) => f.text),
  }));
  const productEntries = products
    .filter((pr) => placeById.has(pr.placeId))
    .map((pr) => {
      const place = placeById.get(pr.placeId);
      return {
        type: 'product',
        id: pr.id,
        item: pr,
        place,
        fields: [
          field(pr.nameEn, 10),
          field(pr.nameAr, 10),
          ...(pr.searchAliases || []).map((a) => field(a, 7)),
          ...categoryTerms(pr.category).map((t) => ({ text: t, weight: 4 })),
          field(pr.comparisonGroup?.replace(/-/g, ' '), 3),
          field(place.nameEn, 2),
          field(place.nameAr, 2),
          field(place.buildingNameEn, 1),
          field(place.buildingNameAr, 1),
        ].filter((f) => f.text),
      };
    });
  return { placeEntries, productEntries, placeById };
}

/** Score how well a single normalised token matches a field's normalised text. */
function tokenScore(token, text) {
  if (text === token) return 1;
  if (text.startsWith(token)) return 0.85;
  if (text.split(' ').some((w) => w.startsWith(token))) return 0.7;
  if (token.length >= 3 && text.includes(token)) return 0.45;
  return 0;
}

/** Every query token must match at least one field (AND); score = sum of best weighted matches. */
export function scoreEntry(entry, tokens, fullQuery) {
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    for (const f of entry.fields) {
      const s = tokenScore(token, f.text) * f.weight;
      if (s > best) best = s;
    }
    if (best === 0) return 0;
    total += best;
  }
  // Bonus when the whole phrase matches a field exactly or as a prefix.
  for (const f of entry.fields) {
    if (f.text === fullQuery) total += f.weight * 2;
    else if (f.text.startsWith(fullQuery)) total += f.weight;
  }
  return total;
}

export function searchIndex(index, query, { mode = 'all' } = {}) {
  const tokens = tokenize(query);
  const full = normalizeText(query);
  if (!index || tokens.length === 0) return { places: [], products: [] };
  const run = (entries) =>
    entries
      .map((e) => ({ e, score: scoreEntry(e, tokens, full) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.e.item);
  return {
    places: mode === 'products' ? [] : run(index.placeEntries),
    products: mode === 'places' ? [] : run(index.productEntries),
  };
}

/**
 * Autocomplete suggestions grouped by kind. Returns a flat list (for keyboard
 * navigation) of { kind, id, label, sublabel, value }.
 */
export function getSuggestions(index, query, { lang = 'en', limit = 8, buildings = [], t = (k) => k } = {}) {
  const full = normalizeText(query);
  if (!index || full.length < 1) return [];
  const name = (o, base = 'name') => (lang === 'ar' && o[`${base}Ar`]) || o[`${base}En`] || '';
  const { places, products } = searchIndex(index, query);
  const out = [];

  places.slice(0, 3).forEach((p) =>
    out.push({ kind: 'place', id: p.id, label: name(p), sublabel: t(`categories.${p.category}`), value: name(p) }),
  );

  // Collapse products with the same display name (e.g. "Iced Matcha Latte" at 3 cafés).
  const seen = new Map();
  for (const pr of products) {
    const label = name(pr);
    const key = normalizeText(label);
    if (!seen.has(key)) seen.set(key, { label, count: 0 });
    seen.get(key).count += 1;
  }
  [...seen.values()].slice(0, 3).forEach((s) =>
    out.push({ kind: 'product', id: s.label, label: s.label, sublabel: t('search.offeredAt', { count: s.count }), value: s.label }),
  );

  const allCats = ['foodTruck', 'cafeteria', 'cafe', 'hotDrinks', 'coldDrinks', 'coffee', 'matcha', 'meals', 'sandwiches', 'snacks', 'desserts'];
  allCats
    .filter((c) => categoryTerms(c).some((term) => term.startsWith(full) || full.startsWith(term)) || normalizeText(t(`categories.${c}`)).startsWith(full))
    .slice(0, 2)
    .forEach((c) => out.push({ kind: 'category', id: c, label: t(`categories.${c}`), sublabel: t('search.kinds.category'), value: t(`categories.${c}`) }));

  buildings
    .filter((b) => [b.nameEn, b.nameAr, b.buildingNumber].some((v) => v && normalizeText(v).includes(full)))
    .slice(0, 2)
    .forEach((b) => out.push({ kind: 'location', id: b.id, label: name(b), sublabel: t('search.kinds.location'), value: name(b) }));

  return out.slice(0, limit);
}
