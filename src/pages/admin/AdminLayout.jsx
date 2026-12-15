import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../../components/admin/AdminSidebar.jsx';
import { LoadingSpinner, ErrorState } from '../../components/common/States.jsx';
import { fetchAllPlaces, fetchBuildings } from '../../services/placesService.js';
import { fetchAllProducts } from '../../services/productsService.js';
import { fetchAllReviews } from '../../services/reviewsService.js';
import { fetchAllSuggestions } from '../../services/suggestionsService.js';
import { fetchUsers } from '../../services/usersService.js';
import { useData } from '../../context/DataContext.jsx';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';

const LOADERS = {
  places: fetchAllPlaces,
  products: fetchAllProducts,
  buildings: fetchBuildings,
  reviews: fetchAllReviews,
  suggestions: fetchAllSuggestions,
  users: fetchUsers,
};

/**
 * Admin shell: sidebar + an admin-scoped data cache (including unpublished and
 * archived records). Pages read it via useAdmin() and call reload('places') etc.
 * after a write; the public cache is refreshed too so changes appear site-wide.
 */
export default function AdminLayout() {
  const { t } = useTranslation();
  const { reload: reloadPublic } = useData();
  const [data, setData] = useState({ places: [], products: [], buildings: [], reviews: [], suggestions: [], users: [] });
  const [status, setStatus] = useState('loading');
  useDocumentTitle(t('admin.title'));

  const loadAll = useCallback(async () => {
    setStatus('loading');
    const keys = Object.keys(LOADERS);
    const results = await Promise.allSettled(keys.map((k) => LOADERS[k]()));
    const next = {};
    let failed = 0;
    results.forEach((r, i) => {
      next[keys[i]] = r.status === 'fulfilled' ? r.value : [];
      if (r.status === 'rejected') failed += 1;
    });
    setData(next);
    setStatus(failed === keys.length ? 'error' : 'ready');
  }, []);

  const reload = useCallback(
    async (...keys) => {
      const results = await Promise.all(keys.map((k) => LOADERS[k]().catch(() => null)));
      setData((d) => {
        const next = { ...d };
        keys.forEach((k, i) => {
          if (results[i]) next[k] = results[i];
        });
        return next;
      });
      reloadPublic();
    },
    [reloadPublic],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, [loadAll]);

  const ctx = useMemo(() => {
    const placeById = Object.fromEntries(data.places.map((p) => [p.id, p]));
    return { ...data, placeById, reload, reloadAll: loadAll };
  }, [data, reload, loadAll]);

  const pending = data.suggestions.filter((s) => s.status === 'pending').length;

  return (
    <div className="admin-shell container-wide">
      <AdminSidebar pendingCount={pending} />
      <div className="admin-content">
        {status === 'loading' ? <LoadingSpinner /> : status === 'error' ? <ErrorState onRetry={loadAll} /> : <Outlet context={ctx} />}
      </div>
    </div>
  );
}

export function useAdmin() {
  return useOutletContext();
}
