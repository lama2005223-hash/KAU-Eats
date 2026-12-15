import {
  collection, doc, getDocs, query, where, serverTimestamp, writeBatch,
} from 'firebase/firestore';
import { db, requireFirebase } from './firebase.js';

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export async function fetchPublishedProducts() {
  return toList(await getDocs(query(collection(db, 'products'), where('isPublished', '==', true))));
}

export async function fetchAllProducts() {
  return toList(await getDocs(collection(db, 'products')));
}

const sOrNull = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** Build a complete product document. Unknown price → null (never 0). */
export function buildProductDoc(form) {
  const price = form.price === '' || form.price === null || form.price === undefined ? null : Number(form.price);
  const aliases = Array.isArray(form.searchAliases)
    ? form.searchAliases
    : String(form.searchAliases || '').split(',').map((s) => s.trim()).filter(Boolean);
  return {
    placeId: form.placeId,
    nameEn: form.nameEn.trim(),
    nameAr: sOrNull(form.nameAr),
    descriptionEn: sOrNull(form.descriptionEn),
    descriptionAr: sOrNull(form.descriptionAr),
    category: form.category,
    comparisonGroup: sOrNull(form.comparisonGroup)?.toLowerCase().replace(/\s+/g, '-') ?? null,
    searchAliases: aliases.slice(0, 30),
    price,
    currency: 'SAR',
    size: sOrNull(form.size),
    imageUrl: form.imageUrl || null,
    availability: form.availability || 'unknown',
    isPublished: Boolean(form.isPublished),
    isArchived: Boolean(form.isArchived),
    isDemo: Boolean(form.isDemo),
  };
}

/** Menu-relevant fields: a change to any of these bumps the place's lastMenuUpdatedAt. */
const MENU_FIELDS = ['nameEn', 'nameAr', 'price', 'size', 'availability', 'isPublished', 'category', 'descriptionEn', 'descriptionAr'];

export function menuChanged(before, after) {
  if (!before) return true;
  return MENU_FIELDS.some((f) => JSON.stringify(before[f] ?? null) !== JSON.stringify(after[f] ?? null));
}

/**
 * Create (before = null) or update a product and, atomically, touch the parent place's
 * lastMenuUpdatedAt when menu information changed.
 */
export function newProductId() {
  requireFirebase();
  return doc(collection(db, 'products')).id;
}

export async function saveProduct(id, data, before = null) {
  requireFirebase();
  const batch = writeBatch(db);
  const ref = doc(db, 'products', id);
  if (before) batch.update(ref, { ...data, updatedAt: serverTimestamp() });
  else batch.set(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  if (menuChanged(before, data)) {
    batch.update(doc(db, 'places', data.placeId), { lastMenuUpdatedAt: serverTimestamp(), updatedAt: serverTimestamp() });
    if (before && before.placeId !== data.placeId) {
      batch.update(doc(db, 'places', before.placeId), { lastMenuUpdatedAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
  }
  await batch.commit();
  return ref.id;
}

export async function setProductArchived(product, archived) {
  requireFirebase();
  const batch = writeBatch(db);
  batch.update(doc(db, 'products', product.id), {
    isArchived: archived,
    isPublished: archived ? false : product.isPublished,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'places', product.placeId), { lastMenuUpdatedAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await batch.commit();
}

export async function deleteProduct(product) {
  requireFirebase();
  const batch = writeBatch(db);
  batch.delete(doc(db, 'products', product.id));
  batch.update(doc(db, 'places', product.placeId), { lastMenuUpdatedAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await batch.commit();
}

/** Small partial update (publish/availability toggles) that also bumps the menu date. */
export async function patchProduct(product, patch) {
  requireFirebase();
  const batch = writeBatch(db);
  batch.update(doc(db, 'products', product.id), { ...patch, updatedAt: serverTimestamp() });
  batch.update(doc(db, 'places', product.placeId), { lastMenuUpdatedAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await batch.commit();
}
