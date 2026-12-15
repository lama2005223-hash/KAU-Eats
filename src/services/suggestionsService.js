import {
  collection, doc, addDoc, getDocs, query, where, updateDoc, serverTimestamp,
} from 'firebase/firestore';
import { db, requireFirebase } from './firebase.js';

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export async function createSuggestion({ uid, userDisplayName, placeId, productId, correctionType, description, supportingImageUrl }) {
  requireFirebase();
  const ref = await addDoc(collection(db, 'suggestions'), {
    userId: uid,
    userDisplayName: userDisplayName || null,
    placeId,
    productId: productId || null,
    correctionType,
    description: description.trim(),
    supportingImageUrl: supportingImageUrl || null,
    status: 'pending',
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    reviewedBy: null,
  });
  return ref.id;
}

export async function fetchMySuggestions(uid) {
  return toList(await getDocs(query(collection(db, 'suggestions'), where('userId', '==', uid))));
}

export async function fetchAllSuggestions() {
  return toList(await getDocs(collection(db, 'suggestions')));
}

/** Changing status never edits dining data — admins apply corrections explicitly. */
export async function updateSuggestion(id, { status, adminNotes, reviewerUid }) {
  requireFirebase();
  await updateDoc(doc(db, 'suggestions', id), {
    status,
    adminNotes: adminNotes || '',
    reviewedBy: reviewerUid,
    updatedAt: serverTimestamp(),
  });
}
