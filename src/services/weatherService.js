import { WEATHER_CACHE_MS } from '../utils/constants.js';
import { readLocal, writeLocal } from '../utils/storage.js';

const CACHE_KEY = 'weatherCache';

/**
 * Fetch Jeddah's current weather through our serverless proxy (/api/weather),
 * which keeps the OpenWeatherMap key on the server.
 * Returns { data, source: 'live' | 'cache', fetchedAt }.
 * Throws { code: 'WEATHER_NOT_CONFIGURED' | 'WEATHER_UNAVAILABLE' }.
 */
export async function getJeddahWeather({ force = false, fetchImpl = fetch, now = Date.now() } = {}) {
  const cached = readLocal(CACHE_KEY, null);
  if (!force && cached && now - cached.fetchedAt < WEATHER_CACHE_MS) {
    return { data: cached.data, source: 'cache', fetchedAt: cached.fetchedAt };
  }
  let response;
  try {
    response = await fetchImpl('/api/weather', { headers: { Accept: 'application/json' } });
  } catch {
    throw Object.assign(new Error('Network error'), { code: 'WEATHER_UNAVAILABLE' });
  }
  let body = null;
  try {
    body = await response.json();
  } catch {
    /* non-JSON (e.g. SPA fallback when the proxy is not deployed) */
  }
  if (!response.ok || !body || typeof body.temperature !== 'number') {
    const code = body?.error === 'WEATHER_NOT_CONFIGURED' ? 'WEATHER_NOT_CONFIGURED' : 'WEATHER_UNAVAILABLE';
    throw Object.assign(new Error(code), { code });
  }
  writeLocal(CACHE_KEY, { data: body, fetchedAt: now });
  return { data: body, source: 'live', fetchedAt: now };
}
