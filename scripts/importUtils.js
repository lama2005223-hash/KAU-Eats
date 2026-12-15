/**
 * Pure helpers for scripts/import-data.js (unit-tested in tests/unit/importUtils.test.js).
 */
export const PLACE_CATEGORIES = ['foodTruck', 'cafeteria', 'cafe'];
export const PRODUCT_CATEGORIES = ['hotDrinks', 'coldDrinks', 'coffee', 'matcha', 'meals', 'sandwiches', 'snacks', 'desserts', 'other'];
export const AVAILABILITY = ['available', 'unavailable', 'seasonal', 'unknown'];
export const OPERATING_STATUS = ['open', 'closed', 'temporarilyClosed', 'unknown'];

/** Minimal RFC-4180 CSV parser (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);
  const [header = [], ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const nullable = (v) => (v === undefined || v === '' ? null : v);
const num = (v) => (v === undefined || v === null || v === '' ? null : Number(v));

export function csvRowsToDataset(rows) {
  const places = new Map();
  const buildings = new Map();
  for (const r of rows) {
    if (r.buildingId && !buildings.has(r.buildingId)) {
      buildings.set(r.buildingId, {
        id: r.buildingId, nameEn: r.buildingNameEn, nameAr: nullable(r.buildingNameAr),
        buildingNumber: nullable(r.buildingNumber), zone: nullable(r.zone), latitude: null, longitude: null,
      });
    }
    if (!places.has(r.place_id)) {
      places.set(r.place_id, {
        id: r.place_id, nameEn: r.place_nameEn, nameAr: nullable(r.place_nameAr), category: r.place_category,
        descriptionEn: nullable(r.place_descriptionEn), descriptionAr: nullable(r.place_descriptionAr),
        buildingId: nullable(r.buildingId), buildingNameEn: nullable(r.buildingNameEn), buildingNameAr: nullable(r.buildingNameAr),
        zone: nullable(r.zone), floor: nullable(r.floor), directionsEn: nullable(r.directionsEn), directionsAr: nullable(r.directionsAr),
        latitude: num(r.latitude), longitude: num(r.longitude), coordinatesVerified: r.coordinatesVerified === 'true',
        openingHours: nullable(r.openingHours), operatingStatus: r.operatingStatus || 'unknown',
        imageUrl: nullable(r.place_imageUrl), locationImageUrl: nullable(r.locationImageUrl),
        menuImageUrls: r.menuImageUrls ? r.menuImageUrls.split('|').map((s) => s.trim()).filter(Boolean) : [],
        verifiedAt: nullable(r.verifiedAt), isPublished: true, isFeatured: false, products: [],
      });
    }
    if (r.product_id) {
      places.get(r.place_id).products.push({
        id: r.product_id, nameEn: r.product_nameEn, nameAr: nullable(r.product_nameAr), category: r.product_category,
        comparisonGroup: nullable(r.comparisonGroup),
        searchAliases: r.searchAliases ? r.searchAliases.split('|').map((s) => s.trim()).filter(Boolean) : [],
        price: num(r.price), size: nullable(r.size), availability: r.availability || 'unknown', imageUrl: nullable(r.product_imageUrl),
      });
    }
  }
  return { isDemo: false, buildings: [...buildings.values()], places: [...places.values()] };
}

/** Validate and flatten a dataset into Firestore-ready documents (every field present). */
export function normalizeDataset(dataset) {
  const errors = [];
  const isDemo = dataset.isDemo === true;
  const buildings = (dataset.buildings || []).map((b) => ({
    id: b.id, nameEn: b.nameEn || '', nameAr: b.nameAr ?? null, buildingNumber: b.buildingNumber ?? null,
    zone: b.zone ?? null, latitude: num(b.latitude), longitude: num(b.longitude),
    descriptionEn: b.descriptionEn ?? null, descriptionAr: b.descriptionAr ?? null, isDemo,
  }));
  buildings.forEach((b) => { if (!b.id || !b.nameEn) errors.push(`Building missing id/nameEn: ${JSON.stringify(b)}`); });

  const places = [];
  const products = [];
  for (const p of dataset.places || []) {
    if (!p.id) errors.push(`Place missing id: ${p.nameEn}`);
    if (!p.nameEn) errors.push(`Place ${p.id} missing nameEn`);
    if (!PLACE_CATEGORIES.includes(p.category)) errors.push(`Place ${p.id} has invalid category "${p.category}"`);
    const status = p.operatingStatus || 'unknown';
    if (!OPERATING_STATUS.includes(status)) errors.push(`Place ${p.id} has invalid operatingStatus "${status}"`);
    const lat = num(p.latitude);
    const lng = num(p.longitude);
    if ((lat === null) !== (lng === null)) errors.push(`Place ${p.id} must have both latitude and longitude or neither`);
    places.push({
      id: p.id, nameEn: p.nameEn, nameAr: p.nameAr ?? null, descriptionEn: p.descriptionEn ?? null, descriptionAr: p.descriptionAr ?? null,
      category: p.category, buildingId: p.buildingId ?? null, buildingNameEn: p.buildingNameEn ?? null, buildingNameAr: p.buildingNameAr ?? null,
      zone: p.zone ?? null, floor: p.floor ?? null, directionsEn: p.directionsEn ?? null, directionsAr: p.directionsAr ?? null,
      landmarksEn: p.landmarksEn ?? null, landmarksAr: p.landmarksAr ?? null,
      latitude: lat, longitude: lng, coordinatesVerified: p.coordinatesVerified === true && lat !== null,
      imageUrl: p.imageUrl ?? null, locationImageUrl: p.locationImageUrl ?? null, menuImageUrls: p.menuImageUrls || [],
      openingHours: p.openingHours ?? null, operatingStatus: status, isFeatured: p.isFeatured === true,
      isPublished: p.isPublished !== false, isArchived: false, isDemo, verifiedAt: p.verifiedAt ?? null,
    });
    for (const pr of p.products || []) {
      if (!pr.id || !pr.nameEn) errors.push(`Product in ${p.id} missing id/nameEn`);
      if (!PRODUCT_CATEGORIES.includes(pr.category)) errors.push(`Product ${pr.id} has invalid category "${pr.category}"`);
      const price = num(pr.price);
      if (price !== null && (Number.isNaN(price) || price < 0)) errors.push(`Product ${pr.id} has invalid price "${pr.price}"`);
      const availability = pr.availability || 'unknown';
      if (!AVAILABILITY.includes(availability)) errors.push(`Product ${pr.id} has invalid availability "${availability}"`);
      products.push({
        id: pr.id, placeId: p.id, nameEn: pr.nameEn, nameAr: pr.nameAr ?? null,
        descriptionEn: pr.descriptionEn ?? null, descriptionAr: pr.descriptionAr ?? null,
        category: pr.category, comparisonGroup: pr.comparisonGroup ?? null, searchAliases: pr.searchAliases || [],
        price, currency: 'SAR', size: pr.size ?? null, imageUrl: pr.imageUrl ?? null, availability,
        isPublished: pr.isPublished !== false, isArchived: false, isDemo,
      });
    }
  }
  return { buildings, places, products, errors };
}
