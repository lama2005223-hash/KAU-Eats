import {
  collection, doc, getDoc, getDocs, query, where, setDoc, updateDoc, deleteDoc, serverTimestamp,
} from 'firebase/firestore';
import { db, requireFirebase } from './firebase.js';
import { reviewDocId } from '../utils/format.js';

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export async function fetchPublishedReviews() {
  return toList(await getDocs(query(collection(db, 'reviews'), where('moderationStatus', '==', 'published'))));
}

export async function fetchMyReviews(uid) {
  return toList(await getDocs(query(collection(db, 'reviews'), where('userId', '==', uid))));
}

export async function fetchMyReview(uid, placeId) {
  const snap = await getDoc(doc(db, 'reviews', reviewDocId(uid, placeId)));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function fetchAllReviews() {
  return toList(await getDocs(collection(db, 'reviews')));
}

/** One review per user per place, enforced by the deterministic document id + rules. */
export async function saveReview({ uid, displayName, placeId, rating, comment, existing }) {
  requireFirebase();
  const ref = doc(db, 'reviews', reviewDocId(uid, placeId));
  const clean = (comment || '').trim() || null;
  if (existing) {
    await updateDoc(ref, { rating, comment: clean, displayName, updatedAt: serverTimestamp() });
  } else {
    await setDoc(ref, {
      userId: uid,
      placeId,
      displayName,
      rating,
      comment: clean,
      moderationStatus: 'published',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export async function deleteReview(reviewId) {
  requireFirebase();
  await deleteDoc(doc(db, 'reviews', reviewId));
}

export async function setReviewModeration(reviewId, moderationStatus) {
  requireFirebase();
  await updateDoc(doc(db, 'reviews', reviewId), { moderationStatus, updatedAt: serverTimestamp() });
}

/** Aggregate rating stats from published reviews (pure). */
export function computeRatingStats(reviews) {
  const byPlace = {};
  for (const r of reviews) {
    if (r.moderationStatus !== 'published') continue;
    const s = (byPlace[r.placeId] ||= { count: 0, sum: 0, distribution: [0, 0, 0, 0, 0] });
    s.count += 1;
    s.sum += r.rating;
    s.distribution[r.rating - 1] += 1;
  }
  for (const s of Object.values(byPlace)) s.average = s.count ? s.sum / s.count : 0;
  return byPlace;
}
