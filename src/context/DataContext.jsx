import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../services/firebase.js';
import { fetchPublishedPlaces, fetchBuildings } from '../services/placesService.js';
import { fetchPublishedProducts } from '../services/productsService.js';
import { fetchPublishedReviews, computeRatingStats } from '../services/reviewsService.js';
import { fetchPopularity } from '../services/statsService.js';
import { buildSearchIndex } from '../utils/search.js';
import { minKnownPrice } from '../utils/format.js';

const DataContext = createContext(null);

/** Flatten the bundled fictional dataset for read-only preview mode (no Firebase config). */
async function loadDemoDataset() {
  const { default: seed } = await import('../data/demo-seed.json');
  const places = seed.places.map(({ products: _p, ...p }) => ({ ...p, isDemo: true }));
  const products = seed.places.flatMap((p) => p.products.map((pr) => ({ ...pr, placeId: p.id, isDemo: true })));
  return { places, products, buildings: seed.buildings, reviews: [], popularity: {} };
}

/**
 * Loads and caches the published dining dataset once per session. Search,
 * filtering, sorting and recommendations all run against this cache, so typing
 * in a search box never triggers a Firestore request.
 */
export function DataProvider({ children }) {
  const [state, setState] = useState({
    places: [], products: [], buildings: [], reviews: [], popularity: {},
    loading: true, error: null, previewMode: !isFirebaseConfigured,
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      let data;
      if (!isFirebaseConfigured) {
        data = await loadDemoDataset();
      } else {
        const [places, products, buildings, reviews, popularity] = await Promise.all([
          fetchPublishedPlaces(),
          fetchPublishedProducts(),
          fetchBuildings(),
          fetchPublishedReviews(),
          fetchPopularity().catch(() => ({})), // optional: needs Cloud Functions
        ]);
        data = { places, products, buildings, reviews, popularity };
      }
      setState((s) => ({ ...s, ...data, loading: false, error: null }));
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error }));
    }
  }, []);

  /** Refresh only reviews (after a user submits/edits/deletes) without a full reload. */
  const refreshReviews = useCallback(async () => {
    if (!isFirebaseConfigured) return;
    try {
      const reviews = await fetchPublishedReviews();
      setState((s) => ({ ...s, reviews }));
    } catch {
      /* keep the previous list; the caller shows its own error */
    }
  }, []);

  useEffect(() => {
    // Initial fetch of the cached dataset (state is set after the network resolves).
    load();
  }, [load]);

  const derived = useMemo(() => {
    const placeById = Object.fromEntries(state.places.map((p) => [p.id, p]));
    // Only show products whose place is published.
    const products = state.products.filter((p) => placeById[p.placeId]);
    const productsByPlace = {};
    products.forEach((p) => (productsByPlace[p.placeId] ||= []).push(p));
    const minPriceByPlace = Object.fromEntries(state.places.map((p) => [p.id, minKnownPrice(productsByPlace[p.id])]));
    return {
      products,
      placeById,
      productById: Object.fromEntries(products.map((p) => [p.id, p])),
      productsByPlace,
      minPriceByPlace,
      ratingStats: computeRatingStats(state.reviews),
      searchIndex: buildSearchIndex({ places: state.places, products }),
      buildingById: Object.fromEntries(state.buildings.map((b) => [b.id, b])),
    };
  }, [state.places, state.products, state.reviews, state.buildings]);

  const value = useMemo(() => ({ ...state, ...derived, reload: load, refreshReviews }), [state, derived, load, refreshReviews]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
