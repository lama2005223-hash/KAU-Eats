#!/usr/bin/env node
/**
 * Assign (or revoke) the administrator role — the secure way to create the FIRST admin.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/set-admin.js user@example.com
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/set-admin.js user@example.com --revoke
 *
 * The user must already have registered through the app. The script sets the
 * `admin: true` custom claim (what the security rules check) and mirrors
 * role: "admin" into users/{uid} for display. The user must sign out and back
 * in (or wait up to 1 hour) for the new token to take effect.
 *
 * The service-account key grants full project access: keep it out of Git.
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error('Usage: node scripts/set-admin.js <email> [--revoke]');
  process.exit(1);
}
const revoke = flag === '--revoke';

initializeApp({ credential: applicationDefault() });

try {
  const user = await getAuth().getUserByEmail(email);
  await getAuth().setCustomUserClaims(user.uid, revoke ? {} : { admin: true });
  await getFirestore()
    .doc(`users/${user.uid}`)
    .set({ role: revoke ? 'user' : 'admin', updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  console.log(`${revoke ? 'Revoked admin from' : 'Granted admin to'} ${email} (uid ${user.uid}).`);
  console.log('Ask the user to sign out and sign in again to refresh their token.');
  process.exit(0);
} catch (err) {
  console.error('Failed:', err.message);
  process.exit(1);
}
