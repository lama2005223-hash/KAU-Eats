import { getStorage, connectStorageEmulator, ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { app, requireFirebase, useEmulators } from './firebase.js';

// Storage is initialised lazily so its SDK only loads on pages that upload images.
let storage = null;
function getStore() {
  requireFirebase();
  if (!storage) {
    storage = getStorage(app);
    if (useEmulators) connectStorageEmulator(storage, '127.0.0.1', 9199);
  }
  return storage;
}
import { validateImageFile } from '../utils/validation.js';

/**
 * Upload an image with progress reporting. `folder` is one of
 * places/{placeId}, menus/{placeId}, products/{productId}, suggestions/{uid}.
 */
export function uploadImage(folder, file, onProgress) {
  requireFirebase();
  const problem = validateImageFile(file);
  if (problem) {
    const err = new Error(problem);
    err.code = problem;
    return Promise.reject(err);
  }
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const task = uploadBytesResumable(ref(getStore(), path), file, { contentType: file.type });
  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
      reject,
      async () => resolve(await getDownloadURL(task.snapshot.ref)),
    );
  });
}

export function isStorageUrl(url) {
  return typeof url === 'string' && (url.includes('firebasestorage.googleapis.com') || url.includes('127.0.0.1:9199'));
}

/** Delete a previously uploaded file (best effort; ignores local /public images and missing files). */
export async function deleteImageByUrl(url) {
  if (!isStorageUrl(url)) return;
  try {
    await deleteObject(ref(getStore(), url));
  } catch (err) {
    if (err?.code !== 'storage/object-not-found') throw err;
  }
}
