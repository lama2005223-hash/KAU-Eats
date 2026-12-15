import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

/**
 * When the Firebase env vars are missing the app runs in read-only
 * "demo preview" mode: it shows the bundled fictional dataset, clearly labelled,
 * and disables sign-in and every write. Nothing is persisted or simulated.
 */
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);

export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const functionsRegion = env.VITE_FIREBASE_FUNCTIONS_REGION || 'us-central1';

if (app && env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

export const useEmulators = Boolean(app) && env.VITE_USE_FIREBASE_EMULATORS === 'true';

export function requireFirebase() {
  if (!isFirebaseConfigured) {
    const err = new Error('Firebase is not configured');
    err.code = 'firebase/not-configured';
    throw err;
  }
}
