import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  EmailAuthProvider,
  reauthenticateWithCredential,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, requireFirebase } from './firebase.js';

/** Create the Firestore profile. Role is always "user" (rules reject anything else). */
async function createProfile(user, displayName) {
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    displayName,
    email: user.email,
    role: 'user',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// While registration is writing the profile, the auth listener waits on this
// promise instead of racing to create a second profile document.
let registration = null;

export async function register({ fullName, email, password }) {
  requireFirebase();
  await setPersistence(auth, browserLocalPersistence);
  let done;
  registration = new Promise((resolve) => (done = resolve));
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const name = fullName.trim();
    await updateProfile(cred.user, { displayName: name });
    await createProfile(cred.user, name);
    return cred.user;
  } finally {
    done();
    registration = null;
  }
}

export async function login({ email, password, remember }) {
  requireFirebase();
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export function logout() {
  requireFirebase();
  return signOut(auth);
}

export function resetPassword(email) {
  requireFirebase();
  return sendPasswordResetEmail(auth, email.trim());
}

/** Load the profile, creating it if registration was interrupted before the write. */
export async function getOrCreateProfile(user) {
  if (registration) await registration;
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data();
    // Keep the mirrored email in sync after a verified email change.
    if (data.email !== user.email && user.email) {
      await updateDoc(ref, { email: user.email, updatedAt: serverTimestamp() });
      data.email = user.email;
    }
    return { id: snap.id, ...data };
  }
  const displayName = user.displayName || user.email?.split('@')[0] || 'Student';
  await createProfile(user, displayName);
  return { id: user.uid, uid: user.uid, displayName, email: user.email, role: 'user', createdAt: null };
}

export async function updateDisplayName(name) {
  requireFirebase();
  const user = auth.currentUser;
  const clean = name.trim();
  await updateProfile(user, { displayName: clean });
  await updateDoc(doc(db, 'users', user.uid), {
    displayName: clean,
    email: user.email,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Re-authenticate, then send a verification link to the new address.
 * Firebase only switches the email after the user clicks that link.
 */
export async function requestEmailChange({ newEmail, currentPassword }) {
  requireFirebase();
  const user = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await verifyBeforeUpdateEmail(user, newEmail.trim());
}
