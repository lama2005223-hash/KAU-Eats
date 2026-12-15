import { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Clock, MapPin, CalendarClock, Search, MessageSquareWarning, Building2, Layers, Landmark, ExternalLink, Navigation, SearchX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useData } from '../context/DataContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { formatDate, formatPrice, loc } from '../utils/format.js';
import { zoneLabel, placeLocation } from '../utils/labels.js';
import { normalizeText } from '../utils/normalize.js';
import { PRODUCT_CATEGORIES } from '../utils/constants.js';
import { RatingStars } from '../components/common/RatingStars.jsx';
import FavoriteButton from '../components/common/FavoriteButton.jsx';
import CompareButton from '../components/common/CompareButton.jsx';
import SmartImage from '../components/common/SmartImage.jsx';
import MenuImageViewer from '../components/common/MenuImageViewer.jsx';
import LocationMap from '../components/common/LocationMap.jsx';
import StatusPill from '../components/places/StatusPill.jsx';
import AvailabilityTag from '../components/products/AvailabilityTag.jsx';
import ReviewsSection from '../components/reviews/ReviewsSection.jsx';
import { EmptyState, ErrorState, LoadingSpinner } from '../components/common/States.jsx';

function MenuItem({ product, highlighted }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const name = loc(product, 'name', lang);
  const altName = lang === 'ar' ? product.nameEn : product.nameAr;
  const desc = loc(product, 'description', lang);
  const price = formatPrice(product.price, lang);
  return (
    <li id={`product-${product.id}`} className={`menu-item ${highlighted ? 'is-highlighted' : ''}`}>
      <SmartImage src={product.imageUrl} alt={name} className="menu-item-img" demo={product.isDemo} />
      <div className="menu-item-body">
        <div className="menu-item-top">
          <div>
            <h4 className="menu-item-name">{name}</h4>
            {altName && altName !== name && (
              <p className="menu-item-alt" lang={lang === 'ar' ? 'en' : 'ar'}>
                {altName}
              </p>
            )}
          </div>
          <span className={`price ${price ? '' : 'price-unknown'}`}>{price || t('product.priceUnknown')}</span>
        </div>
        {desc && <p className="menu-item-desc">{desc}</p>}
        <div className="menu-item-meta">
          {product.size && <span className="chip chip-soft chip-xs">{product.size}</span>}
          <AvailabilityTag availability={product.availability} />
          <span className="menu-item-actions">
            <FavoriteButton type="product" id={product.id} name={name} variant="inline" />
            <CompareButton id={product.id} name={name} compact />
          </span>
        </div>
      </div>
    </li>
  );
}

export default function PlaceDetails() {
  const { placeId } = useParams();
  const { hash } = useLocation();
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { placeById, productsByPlace, ratingStats, buildingById, loading, error, reload } = useData();
  const [menuQuery, setMenuQuery] = useState('');
  const place = placeById[placeId];
  const name = place ? loc(place, 'name', lang) : '';
  useDocumentTitle(name || t('place.title'));

  const menu = useMemo(() => {
    const items = productsByPlace[placeId] || [];
    const nq = normalizeText(menuQuery);
    const filtered = nq
      ? items.filter((p) =>
          normalizeText([p.nameEn, p.nameAr, ...(p.searchAliases || []), t(`categories.${p.category}`)].join(' ')).includes(nq),
        )
      : items;
    return PRODUCT_CATEGORIES.map((c) => ({
      category: c,
      items: filtered.filter((p) => p.category === c).sort((a, b) => (a.nameEn || '').localeCompare(b.nameEn || '')),
    })).filter((g) => g.items.length);
  }, [productsByPlace, placeId, menuQuery, t]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="container page"><ErrorState onRetry={reload} /></div>;
  if (!place) {
    return (
      <div className="container page">
        <EmptyState
          icon={SearchX}
          title={t('place.notFoundTitle')}
          message={t('place.notFoundMessage')}
          action={<Link to="/explore" className="btn btn-primary">{t('home.exploreCta')}</Link>}
        />
      </div>
    );
  }

  const stats = ratingStats[place.id] || { average: 0, count: 0 };
  const building = buildingById[place.buildingId];
  const totalItems = (productsByPlace[placeId] || []).length;
  const highlightedId = hash.startsWith('#product-') ? hash.slice('#product-'.length) : null;
  const hasVerifiedCoords = place.coordinatesVerified && typeof place.latitude === 'number' && typeof place.longitude === 'number';
  const lastUpdate = formatDate(place.lastMenuUpdatedAt, lang);

  return (
    <div className="container page place-page">
      <nav aria-label={t('common.breadcrumb')} className="breadcrumb">
        <Link to="/explore">{t('nav.explore')}</Link> <span aria-hidden="true">/</span>{' '}
        <Link to={`/explore?category=${place.category}`}>{t(`categories.${place.category}`)}</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{name}</span>
      </nav>

      <header className="place-hero">
        <SmartImage
          src={place.locationImageUrl || place.imageUrl}
          alt={t('place.photoAlt', { name })}
          className="place-hero-img"
          demo={place.isDemo}
          eager
        />
        <div className="place-hero-body">
          <div className="card-tags">
            <span className={`chip chip-${place.category}`}>{t(`categories.${place.category}`)}</span>
            <StatusPill status={place.operatingStatus} />
            {place.isDemo && <span className="chip chip-warn">{t('demo.placeBadge')}</span>}
          </div>
          <h1 className="page-title">{name}</h1>
          {loc(place, 'description', lang) && <p className="page-sub">{loc(place, 'description', lang)}</p>}
          <ul className="place-facts">
            <li className="with-icon">
              <MapPin size={17} aria-hidden="true" /> {placeLocation(place, lang) || t('place.locationPending')}
            </li>
            <li className="with-icon">
              <Clock size={17} aria-hidden="true" /> {place.openingHours || t('place.hoursUnknown')}
            </li>
            <li className="with-icon">
              <CalendarClock size={17} aria-hidden="true" />
              {lastUpdate ? t('place.menuUpdated', { date: lastUpdate }) : t('place.menuUpdatedUnknown')}
            </li>
          </ul>
          <div className="place-hero-actions">
            <a href="#reviews" className="rating-link">
              <RatingStars value={stats.average} count={stats.count} />
            </a>
            <FavoriteButton type="place" id={place.id} name={name} variant="labelled" />
            <Link to={`/suggest-update?place=${place.id}`} className="btn btn-ghost btn-sm">
              <MessageSquareWarning size={16} aria-hidden="true" /> {t('place.suggestUpdate')}
            </Link>
          </div>
        </div>
      </header>

      <div className="place-layout">
        <div className="place-main">
          <section id="menu" className="section-card" aria-labelledby="menu-heading">
            <div className="section-head">
              <h2 id="menu-heading" className="section-title">
                {t('place.digitalMenu')}
              </h2>
              <span className="muted">{t('place.itemCount', { count: totalItems })}</span>
            </div>
            <label className="menu-search">
              <span className="visually-hidden">{t('place.searchMenu')}</span>
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                className="input"
                placeholder={t('place.searchMenuPlaceholder')}
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
              />
            </label>
            {menu.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={totalItems ? t('place.menuNoMatch') : t('place.menuEmpty')}
                message={totalItems ? t('place.menuNoMatchHint') : t('place.menuEmptyHint')}
              />
            ) : (
              menu.map((g) => (
                <div key={g.category} className="menu-group">
                  <h3 className="menu-group-title">{t(`categories.${g.category}`)}</h3>
                  <ul className="menu-list">
                    {g.items.map((p) => (
                      <MenuItem key={p.id} product={p} highlighted={p.id === highlightedId} />
                    ))}
                  </ul>
                </div>
              ))
            )}
            <p className="fine-print">{t('place.priceNote')}</p>
          </section>

          <section className="section-card" aria-labelledby="orig-menu-heading">
            <h2 id="orig-menu-heading" className="section-title">
              {t('place.originalMenu')}
            </h2>
            <p className="muted">{t('place.originalMenuHint')}</p>
            <MenuImageViewer images={place.menuImageUrls || []} placeName={name} demo={place.isDemo} />
          </section>

          <ReviewsSection placeId={place.id} placeName={name} />
        </div>

        <aside className="place-side">
          <section id="location" className="section-card" aria-labelledby="loc-heading">
            <h2 id="loc-heading" className="section-title">
              {t('place.location')}
            </h2>
            <LocationMap latitude={place.latitude} longitude={place.longitude} verified={place.coordinatesVerified} label={name} />
            <dl className="loc-list">
              <div>
                <dt className="with-icon"><Building2 size={16} aria-hidden="true" /> {t('place.building')}</dt>
                <dd>
                  {loc(place, 'buildingName', lang) || t('common.notProvided')}
                  {building?.buildingNumber ? ` (${t('place.buildingNo', { number: building.buildingNumber })})` : ''}
                </dd>
              </div>
              <div>
                <dt className="with-icon"><MapPin size={16} aria-hidden="true" /> {t('place.zone')}</dt>
                <dd>{zoneLabel(place.zone, lang) || t('common.notProvided')}</dd>
              </div>
              <div>
                <dt className="with-icon"><Layers size={16} aria-hidden="true" /> {t('place.floor')}</dt>
                <dd>{place.floor || t('common.notProvided')}</dd>
              </div>
              <div>
                <dt className="with-icon"><Landmark size={16} aria-hidden="true" /> {t('place.landmarks')}</dt>
                <dd>{loc(place, 'landmarks', lang) || t('common.notProvided')}</dd>
              </div>
              <div>
                <dt className="with-icon"><Navigation size={16} aria-hidden="true" /> {t('place.directions')}</dt>
                <dd>{loc(place, 'directions', lang) || t('common.notProvided')}</dd>
              </div>
            </dl>
            <h3 className="sub-title">{t('place.locationPhoto')}</h3>
            <SmartImage src={place.locationImageUrl} alt={t('place.locationPhotoAlt', { name })} className="loc-photo" placeholderLabel={t('place.locationPhotoPending')} />
            {hasVerifiedCoords ? (
              <a
                className="btn btn-outline btn-sm btn-block"
                href={`https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=19/${place.latitude}/${place.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink size={16} aria-hidden="true" /> {t('place.openInMaps')}
              </a>
            ) : null}
            <p className="fine-print">{t('place.noIndoorRoute')}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
