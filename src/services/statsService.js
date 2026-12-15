import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase.js';

/**
 * Popularity = how many users saved an item. Maintained by the onFavoriteWritten
 * Cloud Function in stats/{itemType_itemId}; clients can read but never write it.
 */
export async function fetchPopularity() {
  const snap = await getDocs(collection(db, 'stats'));
  const map = {};
  snap.docs.forEach((d) => {
    map[d.id] = Math.max(0, d.data().favoriteCount || 0);
  });
  return map;
}
