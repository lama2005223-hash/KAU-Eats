import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import en from '../../src/locales/en.json';
import ar from '../../src/locales/ar.json';

const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`]));
const base = (k) => k.replace(/_(zero|one|two|few|many|other)$/, '');
const enKeys = new Set(flat(en).map(base));
const arKeys = new Set(flat(ar).map(base));

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? sourceFiles(p) : /\.(jsx?|tsx?)$/.test(f) ? [p] : [];
  });
}

describe('translations', () => {
  it('English and Arabic have the same keys', () => {
    expect([...enKeys].filter((k) => !arKeys.has(k))).toEqual([]);
    expect([...arKeys].filter((k) => !enKeys.has(k))).toEqual([]);
  });
  it('every static t("key") used in the source exists', () => {
    const missing = [];
    for (const file of sourceFiles('src')) {
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(/\bt\(\s*['"]([a-zA-Z0-9_.]+)['"]/g)) if (!enKeys.has(m[1])) missing.push(`${file}: ${m[1]}`);
      for (const m of src.matchAll(/['"]((?:validation|errors)\.[a-zA-Z]+)['"]/g)) if (!enKeys.has(m[1])) missing.push(`${file}: ${m[1]}`);
    }
    expect(missing).toEqual([]);
  });
  it('dynamic enum keys exist', () => {
    const need = [
      ...['foodTruck', 'cafeteria', 'cafe', 'hotDrinks', 'coldDrinks', 'coffee', 'matcha', 'meals', 'sandwiches', 'snacks', 'desserts', 'other'].map((c) => `categories.${c}`),
      ...['open', 'closed', 'temporarilyClosed', 'unknown'].map((s) => `status.${s}`),
      ...['available', 'unavailable', 'seasonal', 'unknown'].map((s) => `availability.${s}`),
      ...['pending', 'underReview', 'approved', 'rejected'].map((s) => `suggest.status.${s}`),
      ...['incorrectPrice', 'productUnavailable', 'missingProduct', 'incorrectHours', 'incorrectLocation', 'closedOrRelocated', 'outdatedMenu', 'other'].map((s) => `suggest.types.${s}`),
      ...['hot', 'mild', 'cool'].map((s) => `weather.message.${s}`),
      ...['place', 'product', 'category', 'location', 'recent'].map((s) => `search.kinds.${s}`),
      'compare.diff.types', 'compare.diff.sizes', 'admin.roles.user', 'admin.roles.admin',
    ];
    expect(need.filter((k) => !enKeys.has(k) || !arKeys.has(k))).toEqual([]);
  });
  it('keeps the required Arabic search placeholder', () => {
    expect(ar.search.placeholder).toBe('إيش نفسك تاكلين اليوم؟');
  });
});
