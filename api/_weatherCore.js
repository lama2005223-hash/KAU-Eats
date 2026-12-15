/**
 * Shared weather proxy logic used by the Vercel function (api/weather.js)
 * and the Vite dev middleware. Returns only the fields the client needs.
 */
const JEDDAH = { lat: 21.4858, lon: 39.1925 };

export async function handleWeatherRequest(apiKey) {
  if (!apiKey) {
    return { status: 503, body: { error: 'WEATHER_NOT_CONFIGURED' } };
  }
  const url = new URL('https://api.openweathermap.org/data/2.5/weather');
  url.searchParams.set('lat', JEDDAH.lat);
  url.searchParams.set('lon', JEDDAH.lon);
  url.searchParams.set('units', 'metric');
  url.searchParams.set('appid', apiKey);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!response.ok) {
      return { status: 502, body: { error: 'WEATHER_UPSTREAM_ERROR', upstreamStatus: response.status } };
    }
    const data = await response.json();
    const weather = Array.isArray(data.weather) && data.weather[0] ? data.weather[0] : {};
    return {
      status: 200,
      body: {
        city: 'Jeddah',
        temperature: typeof data?.main?.temp === 'number' ? data.main.temp : null,
        feelsLike: typeof data?.main?.feels_like === 'number' ? data.main.feels_like : null,
        condition: weather.main || null,
        description: weather.description || null,
        icon: weather.icon || null,
        observedAt: typeof data.dt === 'number' ? data.dt * 1000 : Date.now(),
      },
    };
  } catch {
    return { status: 502, body: { error: 'WEATHER_FETCH_FAILED' } };
  }
}
