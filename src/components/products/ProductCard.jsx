import { Link } from 'react-router-dom';
import { MapPin, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../context/DataContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatPrice, loc } from '../../utils/format.js';
import { placeLocation } from '../../utils/labels.js';
import FavoriteButton from '../common/FavoriteButton.jsx';
import CompareButton from '../common/CompareButton.jsx';
import SmartImage from '../common/SmartImage.jsx';
import AvailabilityTag from './AvailabilityTag.jsx';

export default function ProductCard({ product }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { placeById } = useData();
  const place = placeById[product.placeId];
  const name = loc(product, 'name', lang);
  const price = formatPrice(product.price, lang);

  return (
    <article className="card product-card">
      <div className="card-media">
        <SmartImage src={product.imageUrl} alt={name} demo={product.isDemo} />
      </div>
      <FavoriteButton type="product" id={product.id} name={name} />
      <div className="card-body">
        <div className="card-tags">
          <span className="chip chip-soft">{t(`categories.${product.category}`)}</span>
          <AvailabilityTag availability={product.availability} />
        </div>
        <h3 className="card-title">{name}</h3>
        {product.size && <p className="card-meta">{product.size}</p>}
        {place && (
          <>
            <p className="card-meta with-icon">
              <Store size={15} aria-hidden="true" />
              <Link to={`/places/${place.id}#product-${product.id}`} className="text-link">
                {loc(place, 'name', lang)}
              </Link>
            </p>
            <p className="card-meta with-icon">
              <MapPin size={15} aria-hidden="true" /> {placeLocation(place, lang) || t('place.locationPending')}
            </p>
          </>
        )}
        <div className="card-row">
          <span className={`price ${price ? '' : 'price-unknown'}`}>{price || t('product.priceUnknown')}</span>
          <CompareButton id={product.id} name={name} />
        </div>
      </div>
    </article>
  );
}
