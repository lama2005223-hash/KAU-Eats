import { Link } from 'react-router-dom';
import { CloudSun, RefreshCw, Thermometer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useWeather from '../../hooks/useWeather.js';
import { useData } from '../../context/DataContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { classifyTemperature, recommendForWeather, weatherSearchTerm } from '../../utils/weather.js';
import { formatPrice, loc } from '../../utils/format.js';

/**
 * Weather-aware suggestions (OpenWeatherMap via our /api/weather proxy).
 * Thresholds are app rules, not scientific or medical advice.
 * The rest of the site works normally if this request fails.
 */
export default function WeatherRecommendation() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { products, placeById, loading: dataLoading } = useData();
  const weather = useWeather();

  const band = weather.status === 'success' ? classifyTemperature(weather.data.temperature) : null;
  const picks = band ? recommendForWeather(products, band, 4) : [];
  const timeFmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <section className="weather-card" aria-labelledby="weather-heading" aria-busy={weather.status === 'loading'}>
      <div className="weather-info">
        <span className="weather-icon" aria-hidden="true">
          {weather.status === 'success' && weather.data.icon ? (
            <img src={`https://openweathermap.org/img/wn/${weather.data.icon}@2x.png`} alt="" width="56" height="56" />
          ) : (
            <CloudSun size={32} />
          )}
        </span>
        <div>
          <h2 id="weather-heading" className="weather-title">
            {t('weather.title')}
          </h2>
          {weather.status === 'loading' && <p className="muted">{t('weather.loading')}</p>}
          {weather.status === 'error' && (
            <>
              <p className="muted">{weather.errorCode === 'WEATHER_NOT_CONFIGURED' ? t('weather.notConfigured') : t('weather.unavailable')}</p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={weather.retry}>
                <RefreshCw size={15} aria-hidden="true" /> {t('common.retry')}
              </button>
            </>
          )}
          {weather.status === 'success' && (
            <>
              <p className="weather-temp">
                <Thermometer size={18} aria-hidden="true" />
                <strong>{Math.round(weather.data.temperature)}°C</strong>
                <span className="muted weather-desc">{weather.data.description}</span>
              </p>
              <p className="weather-message">{t(`weather.message.${band}`)}</p>
              <p className="weather-source">
                {weather.source === 'live' ? t('weather.live') : t('weather.cached', { time: timeFmt.format(weather.fetchedAt) })}
                {' · '}
                {t('weather.disclaimer')}
              </p>
            </>
          )}
        </div>
      </div>

      {weather.status === 'success' && !dataLoading && (
        <div className="weather-picks">
          {picks.length === 0 ? (
            <p className="muted">{t('weather.noMatches')}</p>
          ) : (
            <ul className="pick-list">
              {picks.map((p) => {
                const place = placeById[p.placeId];
                return (
                  <li key={p.id}>
                    <Link to={`/places/${p.placeId}#product-${p.id}`} className="pick">
                      <img src={p.imageUrl || '/images/demo/cold-drink.svg'} alt="" loading="lazy" />
                      <span>
                        <span className="pick-name">{loc(p, 'name', lang)}</span>
                        <span className="pick-sub">
                          {loc(place, 'name', lang)} · {formatPrice(p.price, lang) || t('product.priceUnknown')}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <Link to={`/explore?q=${encodeURIComponent(weatherSearchTerm(band))}&mode=products`} className="text-link">
            {t('weather.seeMore')}
          </Link>
        </div>
      )}
    </section>
  );
}
