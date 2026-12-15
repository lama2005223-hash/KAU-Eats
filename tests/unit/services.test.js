import { describe, it, expect, beforeEach } from 'vitest';
import { getJeddahWeather } from '../../src/services/weatherService.js';
import { parseCsv, csvRowsToDataset, normalizeDataset } from '../../scripts/importUtils.js';
import { readFileSync } from 'node:fs';
import seed from '../../src/data/demo-seed.json';

const ok = (body) => async () => ({ ok: true, json: async () => body });

describe('weather service', () => {
  beforeEach(() => localStorage.clear());
  it('returns live data then serves from cache within 15 minutes', async () => {
    const r1 = await getJeddahWeather({ fetchImpl: ok({ temperature: 33, description: 'clear' }), now: 1000 });
    expect(r1.source).toBe('live');
    const r2 = await getJeddahWeather({ fetchImpl: () => { throw new Error('should not fetch'); }, now: 1000 + 5 * 60000 });
    expect(r2.source).toBe('cache');
    expect(r2.data.temperature).toBe(33);
  });
  it('refetches after the cache expires', async () => {
    await getJeddahWeather({ fetchImpl: ok({ temperature: 33 }), now: 0 });
    const r = await getJeddahWeather({ fetchImpl: ok({ temperature: 20 }), now: 16 * 60000 });
    expect(r.source).toBe('live');
    expect(r.data.temperature).toBe(20);
  });
  it('reports missing configuration', async () => {
    const f = async () => ({ ok: false, json: async () => ({ error: 'WEATHER_NOT_CONFIGURED' }) });
    await expect(getJeddahWeather({ fetchImpl: f })).rejects.toMatchObject({ code: 'WEATHER_NOT_CONFIGURED' });
  });
  it('reports network failures', async () => {
    const f = async () => { throw new TypeError('offline'); };
    await expect(getJeddahWeather({ fetchImpl: f })).rejects.toMatchObject({ code: 'WEATHER_UNAVAILABLE' });
  });
  it('rejects non-JSON responses (proxy not deployed)', async () => {
    const f = async () => ({ ok: true, json: async () => { throw new SyntaxError('html'); } });
    await expect(getJeddahWeather({ fetchImpl: f })).rejects.toMatchObject({ code: 'WEATHER_UNAVAILABLE' });
  });
});

describe('data import', () => {
  it('demo seed has 12 fictional places (5/3/4) and validates', () => {
    const counts = seed.places.reduce((a, p) => ({ ...a, [p.category]: (a[p.category] || 0) + 1 }), {});
    expect(counts).toEqual({ foodTruck: 5, cafeteria: 3, cafe: 4 });
    expect(seed.places.every((p) => p.isDemo && p.latitude === null)).toBe(true);
    const r = normalizeDataset(seed);
    expect(r.errors).toEqual([]);
    expect(r.products.every((p) => p.price === null || typeof p.price === 'number')).toBe(true);
  });
  it('parses the CSV template', () => {
    const ds = csvRowsToDataset(parseCsv(readFileSync('data/import-template.csv', 'utf8')));
    expect(ds.places).toHaveLength(1);
    expect(ds.places[0].products[0].searchAliases).toEqual(['matcha', 'ماتشا']);
    expect(normalizeDataset(ds).errors).toEqual([]);
  });
  it('rejects invalid categories and prices', () => {
    const r = normalizeDataset({ places: [{ id: 'x', nameEn: 'X', category: 'bar', products: [{ id: 'y', nameEn: 'Y', category: 'coffee', price: -2 }] }] });
    expect(r.errors.length).toBe(2);
  });
  it('parses quoted CSV fields', () => {
    expect(parseCsv('a,b\n"x, y","say ""hi"""\n')).toEqual([{ a: 'x, y', b: 'say "hi"' }]);
  });
});
