import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Leaflet + OpenStreetMap map with a single verified marker.
 * Leaflet is imported lazily so the map code only loads on pages that need it.
 * If coordinates are missing or unverified we show an honest notice instead.
 */
export default function LocationMap({ latitude, longitude, verified, label }) {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const hasCoords = typeof latitude === 'number' && typeof longitude === 'number' && verified;

  useEffect(() => {
    if (!hasCoords || !containerRef.current) return undefined;
    let map;
    let cancelled = false;
    (async () => {
      try {
        const L = (await import('leaflet')).default;
        await import('leaflet/dist/leaflet.css');
        if (cancelled || !containerRef.current) return;
        map = L.map(containerRef.current, { scrollWheelZoom: false }).setView([latitude, longitude], 18);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        const icon = L.divIcon({
          className: 'map-pin',
          html: '<span class="map-pin-dot"></span>',
          iconSize: [28, 28],
          iconAnchor: [14, 28],
        });
        L.marker([latitude, longitude], { icon, title: label, alt: label }).addTo(map).bindPopup(label);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [hasCoords, latitude, longitude, label]);

  if (!hasCoords || failed) {
    return (
      <div className="map-placeholder">
        <MapPin size={28} aria-hidden="true" />
        <p>{failed ? t('place.mapFailed') : t('place.noCoordinates')}</p>
      </div>
    );
  }
  return <div ref={containerRef} className="map" role="region" aria-label={t('place.mapLabel', { name: label })} />;
}
