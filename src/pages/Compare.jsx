import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, BadgeCheck, Plus, Scale, Trash2, TriangleAlert, X, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCompare } from '../context/CompareContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { searchIndex as runSearch } from '../utils/search.js';
import { formatPrice, isKnownPrice, loc } from '../utils/format.js';
import { placeLocation } from '../utils/labels.js';
import { COMPARE_LIMIT } from '../utils/constants.js';
import { comparisonDifferences } from '../utils/compare.js';
import AvailabilityTag from '../components/products/AvailabilityTag.jsx';
import { EmptyState, LoadingSpinner } from '../components/common/States.jsx';

function AddRow({ p, inList, full, onAdd }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { placeById } = useData();
  const place = placeById[p.placeId];
  return (
    <li className="add-row">
      <span>
        <strong>{loc(p, 'name', lang)}</strong>
        <span className="muted"> · {loc(place, 'name', lang)}{p.size ? ` · ${p.size}` : ''}</span>
      </span>
      <span className="add-row-right">
        <span className="price">{formatPrice(p.price, lang) || t('product.priceUnknown')}</span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={inList || full}
          onClick={() => onAdd(p.id)}
          aria-label={t('compare.addLabel', { name: loc(p, 'name', lang) })}
        >
          <Plus size={15} aria-hidden="true" /> {inList ? t('compare.inCompare') : t('compare.add')}
        </button>
      </span>
    </li>
  );
}

export default function Compare() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { ids, add, remove, clear } = useCompare();
  const { productById, placeById, products, searchIndex, loading } = useData();
  const [query, setQuery] = useState('');
  const [sortDir, setSortDir] = useState(null); // null | 'asc' | 'desc'
  const debounced = useDebounce(query, 200);
  useDocumentTitle(t('nav.compare'));

  const items = useMemo(() => {
    const list = ids.map((id) => productById[id]).filter(Boolean);
    if (!sortDir) return list;
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (!isKnownPrice(a.price)) return 1;
      if (!isKnownPrice(b.price)) return -1;
      return dir * (a.price - b.price);
    });
  }, [ids, productById, sortDir]);
  const missing = ids.length - items.length;

  const lowest = useMemo(() => {
    const prices = items.map((p) => p.price).filter(isKnownPrice);
    return prices.length > 1 ? Math.min(...prices) : null;
  }, [items]);

  const searchResults = useMemo(
    () => (debounced.trim() ? runSearch(searchIndex, debounced, { mode: 'products' }).products.slice(0, 8) : []),
    [debounced, searchIndex],
  );

  // Same comparison group as something already compared, at a different place.
  const similar = useMemo(() => {
    const groups = new Set(items.map((p) => p.comparisonGroup).filter(Boolean));
    return products.filter((p) => groups.has(p.comparisonGroup) && !ids.includes(p.id)).slice(0, 6);
  }, [items, products, ids]);

  const diffs = comparisonDifferences(items);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container page">
      <header className="page-head">
        <h1 className="page-title">{t('compare.title')}</h1>
        <p className="page-sub">{t('compare.subtitle')}</p>
      </header>

      <section className="section-card" aria-labelledby="cmp-search">
        <h2 id="cmp-search" className="sub-title">{t('compare.searchTitle')}</h2>
        <label className="menu-search">
          <span className="visually-hidden">{t('compare.searchLabel')}</span>
          <Search size={18} aria-hidden="true" />
          <input type="search" className="input" placeholder={t('compare.searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {debounced.trim() && (
          searchResults.length ? (
            <ul className="add-list">{searchResults.map((p) => <AddRow key={p.id} p={p} inList={ids.includes(p.id)} full={ids.length >= COMPARE_LIMIT} onAdd={add} />)}</ul>
          ) : (
            <p className="muted">{t('explore.emptyQuery', { query: debounced })}</p>
          )
        )}
        <p className="fine-print">{t('compare.limitNote', { count: COMPARE_LIMIT })}</p>
      </section>

      {missing > 0 && <p className="notice">{t('compare.missing', { count: missing })}</p>}

      {items.length === 0 ? (
        <EmptyState
          icon={Scale}
          title={t('compare.emptyTitle')}
          message={t('compare.emptyMessage')}
          action={<Link to="/explore?mode=products" className="btn btn-primary">{t('compare.browse')}</Link>}
        />
      ) : (
        <section className="section-card" aria-labelledby="cmp-table">
          <div className="section-head">
            <h2 id="cmp-table" className="section-title">{t('compare.tableTitle', { count: items.length })}</h2>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                aria-label={t('compare.sortPrice')}
              >
                <ArrowUpDown size={15} aria-hidden="true" />
                {sortDir === 'asc' ? t('explore.sort.priceAsc') : sortDir === 'desc' ? t('explore.sort.priceDesc') : t('compare.sortPrice')}
              </button>
              <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => { clear(); setSortDir(null); }}>
                <Trash2 size={15} aria-hidden="true" /> {t('compare.clear')}
              </button>
            </div>
          </div>

          {diffs.length > 0 && (
            <div className="notice notice-warn" role="note">
              <TriangleAlert size={18} aria-hidden="true" />
              <span>
                {t('compare.notIdentical')}{' '}
                {diffs.map((d) => t(`compare.diff.${d}`)).join(' ')}
              </span>
            </div>
          )}

          <div className="table-wrap">
            <table className="table compare-table">
              <caption className="visually-hidden">{t('compare.caption')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('compare.product')}</th>
                  <th scope="col">{t('compare.place')}</th>
                  <th scope="col">{t('compare.size')}</th>
                  <th scope="col">{t('compare.price')}</th>
                  <th scope="col">{t('compare.location')}</th>
                  <th scope="col">{t('compare.availability')}</th>
                  <th scope="col"><span className="visually-hidden">{t('common.actions')}</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => {
                  const place = placeById[p.placeId];
                  const isLowest = lowest !== null && p.price === lowest;
                  return (
                    <tr key={p.id} className={isLowest ? 'is-lowest' : ''}>
                      <th scope="row" data-label={t('compare.product')}>
                        {loc(p, 'name', lang)}
                        {p.comparisonGroup && <span className="cmp-group">{p.comparisonGroup.replace(/-/g, ' ')}</span>}
                      </th>
                      <td data-label={t('compare.place')}>
                        <Link to={`/places/${p.placeId}#product-${p.id}`} className="text-link">{loc(place, 'name', lang)}</Link>
                      </td>
                      <td data-label={t('compare.size')}>{p.size || t('common.notProvided')}</td>
                      <td data-label={t('compare.price')}>
                        <span className={`price ${isKnownPrice(p.price) ? '' : 'price-unknown'}`}>
                          {formatPrice(p.price, lang) || t('product.priceUnknown')}
                        </span>
                        {isLowest && (
                          <span className="lowest-badge">
                            <BadgeCheck size={14} aria-hidden="true" /> {t('compare.lowest')}
                          </span>
                        )}
                      </td>
                      <td data-label={t('compare.location')}>{placeLocation(place, lang) || t('common.notProvided')}</td>
                      <td data-label={t('compare.availability')}>
                        <AvailabilityTag availability={p.availability} />
                        {(!p.availability || p.availability === 'unknown') && <span className="muted">{t('availability.unknown')}</span>}
                      </td>
                      <td>
                        <button type="button" className="icon-btn" onClick={() => remove(p.id)} aria-label={t('compare.removeLabel', { name: loc(p, 'name', lang) })}>
                          <X size={18} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="fine-print">{t('compare.lowestNote')}</p>
        </section>
      )}

      {similar.length > 0 && (
        <section className="section-card" aria-labelledby="cmp-similar">
          <h2 id="cmp-similar" className="sub-title">{t('compare.similarTitle')}</h2>
          <ul className="add-list">{similar.map((p) => <AddRow key={p.id} p={p} inList={ids.includes(p.id)} full={ids.length >= COMPARE_LIMIT} onAdd={add} />)}</ul>
        </section>
      )}
    </div>
  );
}
