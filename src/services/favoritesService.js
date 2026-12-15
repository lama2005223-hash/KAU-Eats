import { collection, doc, onSnapshot, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, requireFirebase } from './firebase.js';
import { favoriteDocId } from '../utils/format.js';

/** Real-time listener so favourite state stays in sync across tabs and devices. Returns unsubscribe. */
export function subscribeFavorites(uid, onChange, onError) {
  return onSnapshot(
    collection(db, 'users', uid, 'favorites'),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

/** Deterministic id `${itemType}_${itemId}` prevents duplicates. */
export async function addFavorite(uid, itemType, itemId) {
  requireFirebase();
  await setDoc(doc(db, 'users', uid, 'favorites', favoriteDocId(itemType, itemId)), {
    itemId,
    itemType,
    createdAt: serverTimestamp(),
  });
}

export async function removeFavorite(uid, itemType, itemId) {
  requireFirebase();
  await deleteDoc(doc(db, 'users', uid, 'favorites', favoriteDocId(itemType, itemId)));
}
