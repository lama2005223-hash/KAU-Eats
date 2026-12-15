import { describe, it, expect } from 'vitest';
import seed from '../../src/data/demo-seed.json';
import { normalizeText } from '../../src/utils/normalize.js';
import { buildSearchIndex, searchIndex, getSuggestions } from '../../src/utils/search.js';
import { classifyTemperature, servingTemperature, recommendForWeather } from '../../src/utils/weather.js';
import { haversineMeters, rankPlacesNearBuilding } from '../../src/utils/geo.js';
import { sortProducts, sortPlaces } from '../../src/utils/sorting.js';
import { formatPrice, minKnownPrice, favoriteDocId, reviewDocId } from '../../src/utils/format.js';
import { comparisonDifferences } from '../../src/utils/compare.js';
import { redirectTarget } from '../../src/utils/redirect.js';
import { addRecent } from '../../src/hooks/useRecentSearches.js';
import { computeRatingStats } from '../../src/services/reviewsService.js';
import { menuChanged, buildProductDoc } from '../../src/services/productsService.js';

const places = seed.places.map(({ products: _p, ...p }) => p);
const products = seed.places.flatMap((p) => p.products.map((pr) => ({ ...pr, placeId: p.id })));
const index = buildSearchIndex({ places, products });

describe('normalizeText', () => {
  it('handles case, accents and whitespace', () => {
    expect(normalizeText('  Café   LATTE ')).toBe('cafe latte');
  });
  it('unifies Arabic letter variants and strips diacritics/tatweel', () => {
    expect(normalizeText('أَمريكانـو')).toBe(normalizeText('امريكانو'));
    expect(normalizeText('قهوة')).toBe('قهوه');
    expect(normalizeText('مقهى')).toBe('مقهي');
    expect(normalizeText('١٢٣')).toBe('123');
  });
});

describe('search', () => {
  it('finds every matcha product with its place (English)', () => {
    const r = searchIndex(index, 'Matcha');
    expect(r.products.length).toBeGreaterThanOrEqual(6);
    expect(r.products.every((p) => p.placeId)).toBe(true);
    expect(r.places.map((p) => p.id)).toContain('demo-matcha-house');
  });
  it('supports Arabic queries and spelling variants', () => {
    const a = searchIndex(index, 'ماتشا', { mode: 'products' });
    expect(a.products.length).toBeGreaterThanOrEqual(6);
    expect(searchIndex(index, 'قهوه').products.length).toBeGreaterThan(0);
  });
  it('matches aliases, categories and buildings', () => {
    expect(searchIndex(index, 'gahwa').products[0].nameEn).toBe('Saudi Coffee');
    expect(searchIndex(index, 'food truck', { mode: 'places' }).places).toHaveLength(5);
    expect(searchIndex(index, 'Demo Building A', { mode: 'places' }).places.length).toBeGreaterThan(0);
  });
  it('returns empty results for nonsense and empty queries', () => {
    expect(searchIndex(index, 'zzzzqq')).toEqual({ places: [], products: [] });
    expect(searchIndex(index, '   ')).toEqual({ places: [], products: [] });
  });
  it('respects search mode', () => {
    expect(searchIndex(index, 'matcha', { mode: 'places' }).products).toEqual([]);
    expect(searchIndex(index, 'matcha', { mode: 'products' }).places).toEqual([]);
  });
  it('builds grouped, de-duplicated autocomplete suggestions', () => {
    const s = getSuggestions(index, 'matcha', { t: (k) => k });
    const kinds = new Set(s.map((x) => x.kind));
    expect(kinds.has('place') && kinds.has('product')).toBe(true);
    expect(s.filter((x) => x.label === 'Iced Matcha Latte')).toHaveLength(1);
  });
});

describe('weather recommendations', () => {
  it('classifies thresholds', () => {
    expect(classifyTemperature(30)).toBe('hot');
    expect(classifyTemperature(29.9)).toBe('mild');
    expect(classifyTemperature(22)).toBe('mild');
    expect(classifyTemperature(21.9)).toBe('cool');
    expect(classifyTemperature(undefined)).toBe(null);
  });
  it('infers serving temperature', () => {
    expect(servingTemperature({ category: 'matcha', nameEn: 'Iced Matcha Latte' })).toBe('cold');
    expect(servingTemperature({ category: 'coffee', nameEn: 'Cappuccino' })).toBe('hot');
    expect(servingTemperature({ category: 'meals', nameEn: 'Kabsa' })).toBe(null);
  });
  it('recommends cold drinks when hot and hot drinks when cool', () => {
    expect(recommendForWeather(products, 'hot').every((p) => servingTemperature(p) === 'cold')).toBe(true);
    expect(recommendForWeather(products, 'cool').every((p) => servingTemperature(p) === 'hot')).toBe(true);
    expect(recommendForWeather(products, 'hot').length).toBeGreaterThan(0);
  });
});

describe('geo', () => {
  it('computes straight-line distance', () => {
    const d = haversineMeters({ latitude: 21.49, longitude: 39.24 }, { latitude: 21.491, longitude: 39.24 });
    expect(d).toBeGreaterThan(100);
    expect(d).toBeLessThan(120);
    expect(haversineMeters({ latitude: null }, { latitude: 1, longitude: 1 })).toBe(null);
  });
  it('ranks same building, then same zone, then elsewhere', () => {
    const b = seed.buildings.find((x) => x.id === 'demo-bldg-a');
    const ranked = rankPlacesNearBuilding(places, b);
    expect(ranked[0].tier).toBe(0);
    const tiers = ranked.map((r) => r.tier);
    expect([...tiers].sort()).toEqual(tiers);
    expect(ranked.every((r) => r.distance === null)).toBe(true); // demo data has no verified coordinates
  });
});

describe('sorting & prices', () => {
  it('sorts products by numeric price with unknown prices last', () => {
    const asc = sortProducts(products, 'priceAsc');
    expect(asc[0].price).toBe(1.5);
    expect(asc[asc.length - 1].price).toBe(null);
    const desc = sortProducts(products, 'priceDesc');
    expect(desc[0].price).toBe(24);
  });
  it('sorts places by minimum known menu price', () => {
    const byPlace = {};
    products.forEach((p) => (byPlace[p.placeId] ||= []).push(p));
    const sorted = sortPlaces(places, 'priceAsc', { productsByPlace: byPlace });
    expect(sorted[0].id).toBe('demo-central-cafeteria');
  });
  it('sorts by popularity counts', () => {
    const sorted = sortPlaces(places, 'popular', { popularity: { 'place_demo-pearl-cafe': 5 } });
    expect(sorted[0].id).toBe('demo-pearl-cafe');
  });
  it('formats and handles unknown prices', () => {
    expect(formatPrice(null)).toBe(null);
    expect(formatPrice(12)).toMatch(/12/);
    expect(minKnownPrice([{ price: null }, { price: 9 }, { price: 4 }])).toBe(4);
    expect(minKnownPrice([{ price: null }])).toBe(null);
  });
  it('creates deterministic ids', () => {
    expect(favoriteDocId('place', 'x')).toBe('place_x');
    expect(reviewDocId('u1', 'p1')).toBe('u1_p1');
  });
});

describe('comparison', () => {
  it('flags different sizes and types', () => {
    expect(comparisonDifferences([{ id: 1, comparisonGroup: 'a', size: 'M' }, { id: 2, comparisonGroup: 'a', size: 'M' }])).toEqual([]);
    expect(comparisonDifferences([{ id: 1, comparisonGroup: 'a', size: 'M' }, { id: 2, comparisonGroup: 'b', size: 'L' }])).toEqual(['types', 'sizes']);
  });
});

describe('reviews aggregation', () => {
  it('uses only published reviews', () => {
    const s = computeRatingStats([
      { placeId: 'p', rating: 5, moderationStatus: 'published' },
      { placeId: 'p', rating: 3, moderationStatus: 'published' },
      { placeId: 'p', rating: 1, moderationStatus: 'hidden' },
    ]);
    expect(s.p.count).toBe(2);
    expect(s.p.average).toBe(4);
    expect(s.p.distribution).toEqual([0, 0, 1, 0, 1]);
  });
});

describe('products', () => {
  it('stores unknown price as null, never 0', () => {
    const d = buildProductDoc({ placeId: 'p', nameEn: 'X', category: 'coffee', price: '', searchAliases: 'a, b' });
    expect(d.price).toBe(null);
    expect(d.searchAliases).toEqual(['a', 'b']);
    expect(d.currency).toBe('SAR');
  });
  it('detects menu changes for lastMenuUpdatedAt', () => {
    const a = { nameEn: 'X', price: 5 };
    expect(menuChanged(a, { ...a })).toBe(false);
    expect(menuChanged(a, { ...a, price: 6 })).toBe(true);
    expect(menuChanged(null, a)).toBe(true);
  });
});

describe('misc', () => {
  it('keeps recent searches unique and capped', () => {
    let l = [];
    ['a', 'b', 'A', 'c', 'd', 'e', 'f', 'g'].forEach((x) => (l = addRecent(l, x)));
    expect(l).toHaveLength(6);
    expect(l[0]).toBe('g');
    expect(l).toEqual(['g', 'f', 'e', 'd', 'c', 'A']); // 'a' and 'A' de-duplicated
  });
  it('preserves intended destination after login', () => {
    expect(redirectTarget({ from: { pathname: '/favorites', search: '?x=1' } })).toBe('/favorites?x=1');
    expect(redirectTarget({ from: { pathname: '/login' } })).toBe('/');
    expect(redirectTarget(null)).toBe('/');
  });
});
