/** Approximate straight-line ("as the crow flies") distance in metres — NOT walking distance. */
export function haversineMeters(a, b) {
  if (!hasCoords(a) || !hasCoords(b)) return null;
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function hasCoords(o) {
  return !!o && typeof o.latitude === 'number' && typeof o.longitude === 'number';
}

/**
 * Rank places relative to a chosen building.
 * Tier 0 = same building, 1 = same zone, 2 = elsewhere. Within a tier, places with
 * verified coordinates are ordered by straight-line distance when the building has coordinates.
 */
export function rankPlacesNearBuilding(places, building) {
  if (!building) return [];
  return places
    .map((p) => {
      const tier = p.buildingId === building.id ? 0 : p.zone && p.zone === building.zone ? 1 : 2;
      const distance = p.coordinatesVerified ? haversineMeters(building, p) : null;
      return { place: p, tier, distance };
    })
    .sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
      if (a.distance !== null) return -1;
      if (b.distance !== null) return 1;
      return (a.place.nameEn || '').localeCompare(b.place.nameEn || '');
    });
}
