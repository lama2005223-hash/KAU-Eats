/**
 * KAU Eats — Cloud Functions (trusted backend operations)
 *
 * 1. onFavoriteWritten  — maintains stats/{itemType_itemId}.favoriteCount,
 *    the "Most Popular" metric. Clients can never write /stats.
 * 2. setUserRole        — callable, admin-only. Sets the `admin` custom claim
 *    and mirrors the role into users/{uid}.role for display.
 *
 * Deploying functions requires the Firebase Blaze (pay-as-you-go) plan.
 * Without them the app still works; popularity counts simply stay at 0 and
 * roles are assigned with scripts/set-admin.js instead.
 */
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

initializeApp();
const db = getFirestore();

export const onFavoriteWritten = onDocumentWritten('users/{uid}/favorites/{favoriteId}', async (event) => {
  const before = event.data?.before?.exists;
  const after = event.data?.after?.exists;
  if (before === after) return; // updates are not allowed by rules; ignore
  const delta = after ? 1 : -1;
  const { favoriteId } = event.params;
  const [itemType, ...rest] = favoriteId.split('_');
  await db.doc(`stats/${favoriteId}`).set(
    {
      itemType,
      itemId: rest.join('_'),
      favoriteCount: FieldValue.increment(delta),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
});

export const setUserRole = onCall(async (request) => {
  if (request.auth?.token?.admin !== true) {
    throw new HttpsError('permission-denied', 'Only administrators can change roles.');
  }
  const { uid, role } = request.data || {};
  if (typeof uid !== 'string' || !['user', 'admin'].includes(role)) {
    throw new HttpsError('invalid-argument', 'uid and role ("user" | "admin") are required.');
  }
  if (uid === request.auth.uid && role !== 'admin') {
    throw new HttpsError('failed-precondition', 'You cannot remove your own administrator role.');
  }
  await getAuth().setCustomUserClaims(uid, role === 'admin' ? { admin: true } : {});
  await db.doc(`users/${uid}`).set({ role, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return { uid, role };
});
