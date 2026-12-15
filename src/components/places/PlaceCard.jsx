import { Link } from 'react-router-dom';
import { MapPin, Clock, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../context/DataContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatPrice, loc } from '../../utils/format.js';
import { placeLocation } from '../../utils/labels.js';
import { RatingStars } from '../common/RatingStars.jsx';
import FavoriteButton from '../common/FavoriteButton.jsx';
import SmartImage from '../common/SmartImage.jsx';
import StatusPill from './StatusPill.jsx';

export default function PlaceCard({ place, extra }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { ratingStats, minPriceByPlace } = useData();
  const name = loc(place, 'name', lang);
  const stats = ratingStats[place.id];
  const minPrice = minPriceByPlace[place.id];

  return (
    <article className="card place-card">
      <Link to={`/places/${place.id}`} className="card-media" tabIndex={-1} aria-hidden="true">
        <SmartImage src={place.imageUrl} alt="" demo={place.isDemo} placeholderLabel={t('place.photoPending')} />
      </Link>
      <FavoriteButton type="place" id={place.id} name={name} />
      <div className="card-body">
        <div className="card-tags">
          <span className={`chip chip-${place.category}`}>{t(`categories.${place.category}`)}</span>
          <StatusPill status={place.operatingStatus} />
        </div>
        <h3 className="card-title">
          <Link to={`/places/${place.id}`} className="stretched-link">
            {name}
          </Link>
        </h3>
        <p className="card-meta with-icon">
          <MapPin size={15} aria-hidden="true" /> {placeLocation(place, lang) || t('place.locationPending')}
        </p>
        {place.openingHours && (
          <p className="card-meta with-icon">
            <Clock size={15} aria-hidden="true" /> {place.openingHours}
          </p>
        )}
        <div className="card-row">
          <RatingStars value={stats?.average || 0} count={stats?.count || 0} size={14} />
          <span className="price-from">
            {minPrice !== null && minPrice !== undefined ? t('place.from', { price: formatPrice(minPrice, lang) }) : t('place.priceUnknown')}
          </span>
        </div>
        {extra}
        <Link to={`/places/${place.id}#menu`} className="btn btn-outline btn-sm btn-block card-action">
          <BookOpen size={16} aria-hidden="true" /> {t('place.viewMenu')}
        </Link>
      </div>
    </article>
  );
}
