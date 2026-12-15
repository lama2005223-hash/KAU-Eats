import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Store, CupSoda } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useData } from '../context/DataContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import PlaceCard from '../components/places/PlaceCard.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import { EmptyState, SkeletonGrid, ErrorState } from '../components/common/States.jsx';
import { toDate } from '../utils/format.js';

export default function Favorites() {
  const { t } = useTranslation();
  const { favorites, loading: favLoading } = useFavorites();
  const { placeById, productById, loading, error, reload } = useData();
  const [tab, setTab] = useState('places');
  useDocumentTitle(t('nav.favorites'));

  const { places, products, unavailable } = useMemo(() => {
    const sorted = [...favorites].sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0));
    const ps = [];
    const prs = [];
    let missing = 0;
    for (const f of sorted) {
      if (f.itemType === 'place') placeById[f.itemId] ? ps.push(placeById[f.itemId]) : (missing += 1);
      else if (f.itemType === 'product') productById[f.itemId] ? prs.push(productById[f.itemId]) : (missing += 1);
    }
    return { places: ps, products: prs, unavailable: missing };
  }, [favorites, placeById, productById]);

  const tabs = [
    { id: 'places', label: t('favorites.places'), count: places.length, icon: Store },
    { id: 'products', label: t('favorites.products'), count: products.length, icon: CupSoda },
  ];
  const current = tab === 'places' ? places : products;

  return (
    <div className="container page">
      <header className="page-head">
        <h1 className="page-title">{t('favorites.title')}</h1>
        <p className="page-sub">{t('favorites.subtitle')}</p>
      </header>

      <div className="tabs" role="tablist" aria-label={t('favorites.title')}>
        {tabs.map((x) => (
          <button
            key={x.id}
            id={`tab-${x.id}`}
            type="button"
            role="tab"
            aria-selected={tab === x.id}
            aria-controls={`panel-${x.id}`}
            className={`tab ${tab === x.id ? 'is-active' : ''}`}
            onClick={() => setTab(x.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const next = tab === 'places' ? 'products' : 'places';
                setTab(next);
                document.getElementById(`tab-${next}`)?.focus();
              }
            }}
            tabIndex={tab === x.id ? 0 : -1}
          >
            <x.icon size={16} aria-hidden="true" /> {x.label} <span className="tab-count">{x.count}</span>
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="tab-panel">
        {loading || favLoading ? (
          <SkeletonGrid count={3} />
        ) : error ? (
          <ErrorState onRetry={reload} />
        ) : current.length === 0 ? (
          <EmptyState
            icon={Heart}
            title={tab === 'places' ? t('favorites.emptyPlacesTitle') : t('favorites.emptyProductsTitle')}
            message={t('favorites.emptyMessage')}
            action={<Link to={tab === 'places' ? '/explore?mode=places' : '/explore?mode=products'} className="btn btn-primary">{t('home.exploreCta')}</Link>}
          />
        ) : (
          <div className="card-grid">
            {tab === 'places' ? current.map((p) => <PlaceCard key={p.id} place={p} />) : current.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
        {unavailable > 0 && <p className="fine-print">{t('favorites.unavailable', { count: unavailable })}</p>}
      </div>
    </div>
  );
}
