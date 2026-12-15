import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Coffee, Truck, UtensilsCrossed, LayoutGrid, Store, CupSoda, SearchX, FilterX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SearchBar from '../components/search/SearchBar.jsx';
import { PillGroup, SortDropdown, LocationFilters } from '../components/search/FilterBar.jsx';
import PlaceCard from '../components/places/PlaceCard.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import { SkeletonGrid, ErrorState, EmptyState } from '../components/common/States.jsx';
import { useData } from '../context/DataContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { searchIndex as runSearch } from '../utils/search.js';
import { sortPlaces, sortProducts } from '../utils/sorting.js';

const ALL_PRODUCTS_PREVIEW = 8;

export default function Explore() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const [params, setParams] = useSearchParams();
  const { places, products, buildings, searchIndex, productsByPlace, popularity, placeById, loading, error, reload } = useData();
  useDocumentTitle(t('nav.explore'));

  const q = params.get('q') || '';
  const mode = ['all', 'places', 'products'].includes(params.get('mode')) ? params.get('mode') : 'all';
  const category = params.get('category') || 'all';
  const building = params.get('building') || '';
  const zone = params.get('zone') || '';
  const sort = params.get('sort') || 'relevance';

  const [input, setInput] = useState(q);
  const [lastQ, setLastQ] = useState(q);
  // Sync the input when the URL changes externally (back/forward, links).
  if (q !== lastQ) {
    setLastQ(q);
    setInput(q);
  }
  const debouncedInput = useDebounce(input, 250);

  const setParam = (key, value, { replace = false } = {}) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'all' && !(key === 'sort' && value === 'relevance')) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace });
  };

  // Live results while typing (debounced, client-side only — no network requests).
  useEffect(() => {
    if (debouncedInput.trim() === q.trim()) return;
    const next = new URLSearchParams(params);
    if (debouncedInput.trim()) next.set('q', debouncedInput.trim());
    else next.delete('q');
    // Intentional: remember that this URL change came from typing, so the input isn't reset.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLastQ(debouncedInput.trim());
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedInput]);

  const results = useMemo(() => {
    const placeOk = (p) =>
      p && (category === 'all' || p.category === category) && (!building || p.buildingId === building) && (!zone || p.zone === zone);
    let ps;
    let prs;
    if (q.trim()) {
      const r = runSearch(searchIndex, q, { mode });
      ps = r.places.filter(placeOk);
      prs = r.products.filter((pr) => placeOk(placeById[pr.placeId]));
    } else {
      ps = mode === 'products' ? [] : places.filter(placeOk);
      prs = mode === 'places' ? [] : products.filter((pr) => placeOk(placeById[pr.placeId]));
    }
    const ctx = { lang, popularity, productsByPlace };
    const defaultSort = q.trim() ? 'relevance' : 'alpha';
    const s = sort === 'relevance' ? defaultSort : sort;
    return { places: sortPlaces(ps, s, ctx), products: sortProducts(prs, s, ctx) };
  }, [q, mode, category, building, zone, sort, places, products, searchIndex, placeById, lang, popularity, productsByPlace]);

  const total = results.places.length + results.products.length;
  const filtersActive = q || category !== 'all' || building || zone || sort !== 'relevance' || mode !== 'all';
  const showProducts = mode === 'all' && !q.trim() ? results.products.slice(0, ALL_PRODUCTS_PREVIEW) : results.products;

  const clearAll = () => {
    setInput('');
    setLastQ('');
    setParams(new URLSearchParams());
  };

  return (
    <div className="container page">
      <header className="page-head">
        <h1 className="page-title">{t('explore.title')}</h1>
        <p className="page-sub">{t('explore.subtitle')}</p>
        <SearchBar value={input} onChange={setInput} onSubmit={(v) => setParam('q', v)} />
      </header>

      <div className="filters" aria-label={t('explore.filters')} role="group">
        <PillGroup
          label={t('explore.searchMode')}
          value={mode}
          onChange={(v) => setParam('mode', v)}
          options={[
            { value: 'all', label: t('explore.modeAll'), icon: LayoutGrid },
            { value: 'places', label: t('explore.modePlaces'), icon: Store },
            { value: 'products', label: t('explore.modeProducts'), icon: CupSoda },
          ]}
        />
        <PillGroup
          label={t('explore.category')}
          value={category}
          onChange={(v) => setParam('category', v)}
          options={[
            { value: 'all', label: t('categories.all') },
            { value: 'foodTruck', label: t('categories.foodTruck'), icon: Truck },
            { value: 'cafeteria', label: t('categories.cafeteria'), icon: UtensilsCrossed },
            { value: 'cafe', label: t('categories.cafe'), icon: Coffee },
          ]}
        />
        <div className="filters-row">
          <LocationFilters
            buildings={buildings}
            building={building}
            zone={zone}
            onBuilding={(v) => setParam('building', v)}
            onZone={(v) => {
              const next = new URLSearchParams(params);
              if (v) next.set('zone', v);
              else next.delete('zone');
              next.delete('building');
              setParams(next);
            }}
          />
          <SortDropdown value={sort} onChange={(v) => setParam('sort', v)} mode={mode} />
          {filtersActive && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>
              <FilterX size={16} aria-hidden="true" /> {t('explore.clearFilters')}
            </button>
          )}
        </div>
        {(sort === 'priceAsc' || sort === 'priceDesc') && mode !== 'products' && (
          <p className="fine-print">{t('explore.placePriceNote')}</p>
        )}
        {sort === 'popular' && <p className="fine-print">{t('explore.popularNote')}</p>}
      </div>

      <p className="results-count" aria-live="polite">
        {loading ? t('common.loading') : q ? t('explore.resultsFor', { count: total, query: q }) : t('explore.results', { count: total })}
      </p>

      {loading ? (
        <SkeletonGrid count={8} />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : total === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t('explore.emptyTitle')}
          message={q ? t('explore.emptyQuery', { query: q }) : t('explore.emptyFilters')}
          action={
            <button type="button" className="btn btn-primary" onClick={clearAll}>
              {t('explore.clearFilters')}
            </button>
          }
        />
      ) : (
        <>
          {results.places.length > 0 && (
            <section aria-labelledby="res-places" className="results-section">
              {mode === 'all' && (
                <h2 id="res-places" className="results-heading">
                  {t('explore.placesHeading', { count: results.places.length })}
                </h2>
              )}
              <div className="card-grid">
                {results.places.map((p) => (
                  <PlaceCard key={p.id} place={p} />
                ))}
              </div>
            </section>
          )}
          {results.products.length > 0 && (
            <section aria-labelledby="res-products" className="results-section">
              {mode === 'all' && (
                <h2 id="res-products" className="results-heading">
                  {t('explore.productsHeading', { count: results.products.length })}
                </h2>
              )}
              <div className="card-grid">
                {showProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {showProducts.length < results.products.length && (
                <div className="center-row">
                  <button type="button" className="btn btn-outline" onClick={() => setParam('mode', 'products')}>
                    {t('explore.showAllProducts', { count: results.products.length })}
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
