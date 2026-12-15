import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Coffee, Truck, UtensilsCrossed, Search, Heart, Scale, MessageSquareWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SearchBar from '../components/search/SearchBar.jsx';
import CategoryCard from '../components/places/CategoryCard.jsx';
import PlaceCard from '../components/places/PlaceCard.jsx';
import NearBuilding from '../components/places/NearBuilding.jsx';
import WeatherRecommendation from '../components/weather/WeatherRecommendation.jsx';
import { SkeletonGrid, ErrorState, EmptyState } from '../components/common/States.jsx';
import { useData } from '../context/DataContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { toDate } from '../utils/format.js';

/**
 * Hero artwork. This is an original illustration bundled with the project.
 * To use a real, properly licensed food photograph instead, place it at
 * public/images/hero.jpg and change this constant to '/images/hero.jpg'.
 */
const HERO_IMAGE = '/images/hero-illustration.svg';

const CATEGORIES = [
  { id: 'foodTruck', icon: Truck, image: '/images/demo/food-truck.svg' },
  { id: 'cafeteria', icon: UtensilsCrossed, image: '/images/demo/cafeteria.svg' },
  { id: 'cafe', icon: Coffee, image: '/images/demo/cafe.svg' },
];

export default function Home() {
  const { t } = useTranslation();
  const { isRtl } = useLanguage();
  const navigate = useNavigate();
  const { places, loading, error, reload } = useData();
  const [query, setQuery] = useState('');
  useDocumentTitle(null);
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const counts = useMemo(() => {
    const c = { foodTruck: 0, cafeteria: 0, cafe: 0 };
    places.forEach((p) => (c[p.category] = (c[p.category] || 0) + 1));
    return c;
  }, [places]);

  const newest = useMemo(
    () => [...places].sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0)).slice(0, 4),
    [places],
  );

  return (
    <>
      <section className="hero" style={{ '--hero-image': `url(${HERO_IMAGE})` }}>
        <div className="hero-overlay" />
        <div className="container hero-inner">
          <p className="hero-eyebrow">{t('brand.tagline')}</p>
          <h1 className="hero-title">{t('home.heroTitle')}</h1>
          <p className="hero-text">{t('home.heroText')}</p>
          <SearchBar
            size="hero"
            value={query}
            onChange={setQuery}
            onSubmit={(q) => q && navigate(`/explore?q=${encodeURIComponent(q)}`)}
          />
          <div className="hero-actions">
            <Link to="/explore" className="btn btn-gold btn-lg">
              {t('home.exploreCta')} <Arrow size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container section" aria-labelledby="cat-heading">
        <div className="section-head">
          <div>
            <h2 id="cat-heading" className="section-title">
              {t('home.categoriesTitle')}
            </h2>
            <p className="section-sub">{t('home.categoriesSub')}</p>
          </div>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.id} category={c.id} count={counts[c.id] || 0} image={c.image} icon={c.icon} />
          ))}
        </div>
      </section>

      <section className="container section split-2">
        <WeatherRecommendation />
        <NearBuilding limit={5} />
      </section>

      <section className="container section" aria-labelledby="new-heading">
        <div className="section-head">
          <div>
            <h2 id="new-heading" className="section-title">
              {t('home.newTitle')}
            </h2>
            <p className="section-sub">{t('home.newSub')}</p>
          </div>
          <Link to="/explore?mode=places" className="btn btn-outline btn-sm">
            {t('common.viewAll')} <Arrow size={16} aria-hidden="true" />
          </Link>
        </div>
        {loading ? (
          <SkeletonGrid count={4} />
        ) : error ? (
          <ErrorState onRetry={reload} />
        ) : newest.length === 0 ? (
          <EmptyState title={t('home.noPlacesTitle')} message={t('home.noPlacesMessage')} />
        ) : (
          <div className="card-grid">
            {newest.map((p) => (
              <PlaceCard key={p.id} place={p} />
            ))}
          </div>
        )}
      </section>

      <section className="container section about" aria-labelledby="about-heading">
        <div className="about-media">
          <img src="/images/demo/cafe.svg" alt="" loading="lazy" />
          <span className="about-badge">{t('brand.supportingTagline')}</span>
        </div>
        <div className="about-text">
          <p className="eyebrow">{t('home.aboutEyebrow')}</p>
          <h2 id="about-heading" className="section-title">
            {t('home.aboutTitle')}
          </h2>
          <p>{t('home.aboutP1')}</p>
          <p>{t('home.aboutP2')}</p>
          <ul className="feature-list">
            <li><Search size={18} aria-hidden="true" /> {t('home.feature1')}</li>
            <li><Scale size={18} aria-hidden="true" /> {t('home.feature2')}</li>
            <li><Heart size={18} aria-hidden="true" /> {t('home.feature3')}</li>
            <li><MessageSquareWarning size={18} aria-hidden="true" /> {t('home.feature4')}</li>
          </ul>
          <p className="fine-print">{t('home.aboutNote')}</p>
        </div>
      </section>
    </>
  );
}
