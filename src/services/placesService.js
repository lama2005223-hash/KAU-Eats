import {
  collection, doc, getDocs, query, where, addDoc, setDoc, updateDoc, deleteDoc,
  serverTimestamp, writeBatch,
} from 'firebase/firestore';
import { db, requireFirebase } from './firebase.js';

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export async function fetchPublishedPlaces() {
  return toList(await getDocs(query(collection(db, 'places'), where('isPublished', '==', true))));
}

export async function fetchAllPlaces() {
  return toList(await getDocs(collection(db, 'places')));
}

export async function fetchBuildings() {
  return toList(await getDocs(collection(db, 'buildings')));
}

const nOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const sOrNull = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** Build a complete place document (rules require every field to be present). */
export function buildPlaceDoc(form, buildings = []) {
  const b = buildings.find((x) => x.id === form.buildingId);
  const lat = nOrNull(form.latitude);
  const lng = nOrNull(form.longitude);
  return {
    nameEn: form.nameEn.trim(),
    nameAr: sOrNull(form.nameAr),
    descriptionEn: sOrNull(form.descriptionEn),
    descriptionAr: sOrNull(form.descriptionAr),
    category: form.category,
    buildingId: form.buildingId || null,
    buildingNameEn: b?.nameEn ?? null,
    buildingNameAr: b?.nameAr ?? null,
    zone: form.zone || b?.zone || null,
    floor: sOrNull(form.floor),
    directionsEn: sOrNull(form.directionsEn),
    directionsAr: sOrNull(form.directionsAr),
    landmarksEn: sOrNull(form.landmarksEn),
    landmarksAr: sOrNull(form.landmarksAr),
    latitude: lat,
    longitude: lng,
    coordinatesVerified: Boolean(form.coordinatesVerified) && lat !== null && lng !== null,
    imageUrl: form.imageUrl || null,
    locationImageUrl: form.locationImageUrl || null,
    menuImageUrls: Array.isArray(form.menuImageUrls) ? form.menuImageUrls : [],
    openingHours: sOrNull(form.openingHours),
    operatingStatus: form.operatingStatus || 'unknown',
    isFeatured: Boolean(form.isFeatured),
    isPublished: Boolean(form.isPublished),
    isArchived: Boolean(form.isArchived),
    isDemo: Boolean(form.isDemo),
    verifiedAt: form.verifiedAt ?? null,
    lastMenuUpdatedAt: form.lastMenuUpdatedAt ?? null,
  };
}

export async function createPlace(data) {
  requireFirebase();
  const ref = await addDoc(collection(db, 'places'), {
    ...data,
    lastMenuUpdatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePlace(id, data, { menuChanged = false } = {}) {
  requireFirebase();
  const patch = { ...data, updatedAt: serverTimestamp() };
  if (menuChanged) patch.lastMenuUpdatedAt = serverTimestamp();
  else delete patch.lastMenuUpdatedAt;
  await updateDoc(doc(db, 'places', id), patch);
}

/** Archive = unpublish + flag, keeping reviews/products intact (no orphans). */
export async function archivePlace(id, products = []) {
  requireFirebase();
  const batch = writeBatch(db);
  batch.update(doc(db, 'places', id), { isArchived: true, isPublished: false, updatedAt: serverTimestamp() });
  products
    .filter((p) => p.placeId === id && p.isPublished)
    .forEach((p) => batch.update(doc(db, 'products', p.id), { isPublished: false, isArchived: true, updatedAt: serverTimestamp() }));
  await batch.commit();
}

export async function restorePlace(id) {
  requireFirebase();
  await updateDoc(doc(db, 'places', id), { isArchived: false, updatedAt: serverTimestamp() });
}

/** Hard delete is only allowed once a place has no products (prevents orphaned menu items). */
export async function deletePlace(id, products = []) {
  requireFirebase();
  if (products.some((p) => p.placeId === id)) {
    const err = new Error('Place still has products');
    err.code = 'kau/place-has-products';
    throw err;
  }
  await deleteDoc(doc(db, 'places', id));
}

export async function saveBuilding(id, form) {
  requireFirebase();
  const data = {
    nameEn: form.nameEn.trim(),
    nameAr: sOrNull(form.nameAr),
    buildingNumber: sOrNull(form.buildingNumber),
    zone: form.zone || null,
    latitude: nOrNull(form.latitude),
    longitude: nOrNull(form.longitude),
    descriptionEn: sOrNull(form.descriptionEn),
    descriptionAr: sOrNull(form.descriptionAr),
    isDemo: Boolean(form.isDemo),
  };
  if (id) await setDoc(doc(db, 'buildings', id), data, { merge: true });
  else await addDoc(collection(db, 'buildings'), data);
}

export async function deleteBuilding(id) {
  requireFirebase();
  await deleteDoc(doc(db, 'buildings', id));
}

/** Small partial update (publish/feature toggles). Rules still validate the merged document. */
export async function patchPlace(id, patch) {
  requireFirebase();
  await updateDoc(doc(db, 'places', id), { ...patch, updatedAt: serverTimestamp() });
}
