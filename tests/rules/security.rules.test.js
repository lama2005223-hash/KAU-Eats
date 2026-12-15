/**
 * Firestore + Storage security rules tests. Run with the emulator:
 *   npm run test:rules
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, collection, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';

let env;
const PROJECT = 'demo-kau-eats';

const place = (over = {}) => ({
  nameEn: 'Test Café', nameAr: null, descriptionEn: null, descriptionAr: null, category: 'cafe',
  buildingId: null, buildingNameEn: null, buildingNameAr: null, zone: null, floor: null,
  directionsEn: null, directionsAr: null, landmarksEn: null, landmarksAr: null,
  latitude: null, longitude: null, coordinatesVerified: false, imageUrl: null, locationImageUrl: null,
  menuImageUrls: [], openingHours: null, operatingStatus: 'unknown', isFeatured: false, isPublished: true,
  isArchived: false, isDemo: true, verifiedAt: null, lastMenuUpdatedAt: null, createdAt: null, updatedAt: null, ...over,
});

const alice = () => env.authenticatedContext('alice', { email: 'alice@example.com' }).firestore();
const bob = () => env.authenticatedContext('bob', { email: 'bob@example.com' }).firestore();
const admin = () => env.authenticatedContext('admin1', { email: 'admin@example.com', admin: true }).firestore();
const guest = () => env.unauthenticatedContext().firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
    storage: { rules: readFileSync('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 },
  });
});
afterAll(async () => env?.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'places/pub'), place());
    await setDoc(doc(db, 'places/draft'), place({ isPublished: false }));
    await setDoc(doc(db, 'users/alice'), { uid: 'alice', displayName: 'Alice', email: 'alice@example.com', role: 'user' });
    await setDoc(doc(db, 'reviews/bob_pub'), { userId: 'bob', placeId: 'pub', displayName: 'Bob', rating: 4, comment: null, moderationStatus: 'published' });
    await setDoc(doc(db, 'suggestions/s1'), { userId: 'bob', status: 'pending', placeId: 'pub' });
  });
});

const profile = (uid, email, role = 'user') => ({ uid, displayName: 'Name', email, role, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });

describe('public access', () => {
  it('guests read published places only', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'places/pub')));
    await assertFails(getDoc(doc(guest(), 'places/draft')));
    await assertSucceeds(getDocs(query(collection(guest(), 'places'), where('isPublished', '==', true))));
  });
  it('guests cannot write dining data or read profiles/suggestions', async () => {
    await assertFails(setDoc(doc(guest(), 'places/x'), place()));
    await assertFails(getDoc(doc(guest(), 'users/alice')));
    await assertFails(getDoc(doc(guest(), 'suggestions/s1')));
  });
});

describe('users', () => {
  it('can create own profile only with role user', async () => {
    await assertFails(setDoc(doc(bob(), 'users/bob'), profile('bob', 'bob@example.com', 'admin')));
    await assertSucceeds(setDoc(doc(bob(), 'users/bob'), profile('bob', 'bob@example.com')));
  });
  it('cannot change own role or touch other users', async () => {
    await assertFails(updateDoc(doc(alice(), 'users/alice'), { role: 'admin' }));
    await assertSucceeds(updateDoc(doc(alice(), 'users/alice'), { displayName: 'Alice A', email: 'alice@example.com', updatedAt: serverTimestamp() }));
    await assertFails(getDoc(doc(bob(), 'users/alice')));
    await assertFails(updateDoc(doc(bob(), 'users/alice'), { displayName: 'Hacked', email: 'bob@example.com', updatedAt: serverTimestamp() }));
  });
  it('manages only own favorites with deterministic ids', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'users/alice/favorites/place_pub'), { itemId: 'pub', itemType: 'place', createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(alice(), 'users/alice/favorites/random'), { itemId: 'pub', itemType: 'place', createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(bob(), 'users/alice/favorites/place_pub'), { itemId: 'pub', itemType: 'place', createdAt: serverTimestamp() }));
  });
});

describe('dining data', () => {
  it('only admins write places', async () => {
    await assertFails(setDoc(doc(alice(), 'places/new'), place()));
    await assertSucceeds(setDoc(doc(admin(), 'places/new'), place()));
    await assertFails(setDoc(doc(admin(), 'places/bad'), place({ category: 'bar' })));
  });
  it('aggregate stats are never client-writable', async () => {
    await assertFails(setDoc(doc(admin(), 'stats/place_pub'), { favoriteCount: 999 }));
  });
});

describe('reviews', () => {
  const review = (over = {}) => ({ userId: 'alice', placeId: 'pub', displayName: 'Alice', rating: 5, comment: 'Great', moderationStatus: 'published', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...over });
  it('one review per user per place via deterministic id', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'reviews/alice_pub'), review()));
    await assertFails(setDoc(doc(alice(), 'reviews/whatever'), review()));
    await assertFails(setDoc(doc(alice(), 'reviews/bob_pub'), review({ userId: 'bob' })));
  });
  it('validates rating range', async () => {
    await assertFails(setDoc(doc(alice(), 'reviews/alice_pub'), review({ rating: 6 })));
  });
  it('cannot edit others or self-moderate', async () => {
    await assertFails(updateDoc(doc(alice(), 'reviews/bob_pub'), { rating: 1, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(bob(), 'reviews/bob_pub'), { moderationStatus: 'hidden' }));
    await assertSucceeds(updateDoc(doc(admin(), 'reviews/bob_pub'), { moderationStatus: 'hidden', updatedAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(doc(bob(), 'reviews/bob_pub')));
  });
});

describe('suggestions', () => {
  const s = (over = {}) => ({ userId: 'alice', userDisplayName: 'Alice', placeId: 'pub', productId: null, correctionType: 'incorrectPrice', description: 'Price is now 15 SAR', supportingImageUrl: null, status: 'pending', adminNotes: '', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), reviewedBy: null, ...over });
  it('users submit pending suggestions and cannot approve', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'suggestions/a1'), s()));
    await assertFails(setDoc(doc(alice(), 'suggestions/a2'), s({ status: 'approved' })));
    await assertFails(updateDoc(doc(bob(), 'suggestions/s1'), { status: 'approved' }));
    await assertFails(getDoc(doc(alice(), 'suggestions/s1')));
    await assertSucceeds(updateDoc(doc(admin(), 'suggestions/s1'), { status: 'approved', adminNotes: 'ok', reviewedBy: 'admin1', updatedAt: serverTimestamp() }));
  });
});

describe('storage', () => {
  const img = new Uint8Array([137, 80, 78, 71]);
  it('only admins upload dining images', async () => {
    const userSt = env.authenticatedContext('alice').storage();
    const adminSt = env.authenticatedContext('admin1', { admin: true }).storage();
    await assertFails(uploadBytes(ref(userSt, 'places/pub/a.png'), img, { contentType: 'image/png' }));
    await assertSucceeds(uploadBytes(ref(adminSt, 'places/pub/a.png'), img, { contentType: 'image/png' }));
    await assertFails(uploadBytes(ref(adminSt, 'places/pub/a.pdf'), img, { contentType: 'application/pdf' }));
  });
  it('users upload suggestion images only to their own folder', async () => {
    const userSt = env.authenticatedContext('alice').storage();
    await assertSucceeds(uploadBytes(ref(userSt, 'suggestions/alice/a.png'), img, { contentType: 'image/png' }));
    await assertFails(uploadBytes(ref(userSt, 'suggestions/bob/a.png'), img, { contentType: 'image/png' }));
  });
});
