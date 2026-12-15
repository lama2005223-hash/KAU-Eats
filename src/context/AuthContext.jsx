import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onIdTokenChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase.js';
import { getOrCreateProfile, logout as logoutService } from '../services/authService.js';

const AuthContext = createContext(null);

/**
 * Tracks the Firebase user, their Firestore profile and whether their ID token
 * carries the `admin` custom claim. `initializing` stays true until Firebase has
 * restored the session, so protected routes never redirect prematurely.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [initializing, setInitializing] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    const unsub = onIdTokenChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
        setInitializing(false);
        return;
      }
      try {
        const [token, prof] = await Promise.all([fbUser.getIdTokenResult(), getOrCreateProfile(fbUser)]);
        setIsAdmin(token.claims.admin === true);
        setProfile(prof);
      } catch {
        setIsAdmin(false);
        setProfile(null);
      }
      setUser(fbUser);
      setInitializing(false);
    });
    return unsub;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    setProfile(await getOrCreateProfile(auth.currentUser));
    setUser(auth.currentUser);
  }, []);

  const logout = useCallback(() => logoutService(), []);

  const value = useMemo(
    () => ({
      user,
      profile,
      isAdmin,
      initializing,
      isAuthenticated: Boolean(user),
      displayName: profile?.displayName || user?.displayName || '',
      refreshProfile,
      logout,
      authAvailable: isFirebaseConfigured,
    }),
    [user, profile, isAdmin, initializing, refreshProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
