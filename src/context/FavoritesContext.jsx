import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { subscribeFavorites, addFavorite, removeFavorite } from '../services/favoritesService.js';
import { favoriteDocId } from '../utils/format.js';
import { errorKey } from '../utils/errors.js';

const FavoritesContext = createContext(null);
const PENDING_KEY = 'kaueats.pendingFavorite';

/**
 * Favourites live in Firestore under users/{uid}/favorites and are synced with a
 * real-time listener, so every FavoriteButton on every page shows the same state.
 * Guests who click a heart are sent to login; the intended favourite is stored in
 * sessionStorage and applied right after they sign in.
 */
export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(() => new Set());
  const appliedPending = useRef(false);

  useEffect(() => {
    if (!user) {
      // Clear user-specific state on sign-out.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFavorites([]);
      appliedPending.current = false;
      return undefined;
    }
    setLoading(true);
    const unsub = subscribeFavorites(
      user.uid,
      (list) => {
        setFavorites(list);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsub;
  }, [user]);

  // Apply a favourite the user tried to add before signing in.
  useEffect(() => {
    if (!user || appliedPending.current) return;
    appliedPending.current = true;
    let pendingFav = null;
    try {
      pendingFav = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
      sessionStorage.removeItem(PENDING_KEY);
    } catch {
      /* ignore */
    }
    if (pendingFav?.itemType && pendingFav?.itemId) {
      addFavorite(user.uid, pendingFav.itemType, pendingFav.itemId)
        .then(() => showToast({ type: 'success', message: t('favorites.added') }))
        .catch((err) => showToast({ type: 'error', message: t(errorKey(err)) }));
    }
  }, [user, showToast, t]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);
  const isFavorite = useCallback((type, id) => favoriteIds.has(favoriteDocId(type, id)), [favoriteIds]);

  const toggleFavorite = useCallback(
    async (type, id) => {
      if (!user) {
        try {
          sessionStorage.setItem(PENDING_KEY, JSON.stringify({ itemType: type, itemId: id }));
        } catch {
          /* ignore */
        }
        showToast({ type: 'info', message: t('favorites.loginPrompt') });
        navigate('/login', { state: { from: location } });
        return;
      }
      const key = favoriteDocId(type, id);
      if (pending.has(key)) return;
      setPending((s) => new Set(s).add(key));
      const wasFav = favoriteIds.has(key);
      try {
        if (wasFav) await removeFavorite(user.uid, type, id);
        else await addFavorite(user.uid, type, id);
        showToast({ type: 'success', message: t(wasFav ? 'favorites.removed' : 'favorites.added') });
      } catch (err) {
        showToast({ type: 'error', message: t(errorKey(err)) });
      } finally {
        setPending((s) => {
          const n = new Set(s);
          n.delete(key);
          return n;
        });
      }
    },
    [user, favoriteIds, pending, navigate, location, showToast, t],
  );

  const value = useMemo(
    () => ({ favorites, loading, isFavorite, toggleFavorite, isPending: (type, id) => pending.has(favoriteDocId(type, id)) }),
    [favorites, loading, isFavorite, toggleFavorite, pending],
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider');
  return ctx;
}
