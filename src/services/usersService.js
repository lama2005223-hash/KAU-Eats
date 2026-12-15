import { collection, getDocs } from 'firebase/firestore';
import { app, db, functionsRegion, requireFirebase } from './firebase.js';

export async function fetchUsers() {
  requireFirebase();
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Calls the admin-only `setUserRole` Cloud Function (custom claims need the Admin SDK). */
export async function setUserRole(uid, role) {
  requireFirebase();
  const { getFunctions, httpsCallable } = await import('firebase/functions');
  const fn = httpsCallable(getFunctions(app, functionsRegion), 'setUserRole');
  const res = await fn({ uid, role });
  return res.data;
}
