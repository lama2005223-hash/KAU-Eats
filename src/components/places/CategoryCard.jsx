import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function CategoryCard({ category, count, image, icon: Icon }) {
  const { t } = useTranslation();
  const { isRtl } = useLanguage();
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  return (
    <Link to={`/explore?category=${category}`} className={`category-card cat-${category}`}>
      <img src={image} alt="" loading="lazy" className="category-img" />
      <span className="category-overlay" />
      <span className="category-content">
        <span className="category-icon">
          <Icon size={22} aria-hidden="true" />
        </span>
        <span className="category-name">{t(`categories.${category}`)}</span>
        <span className="category-count">{t('home.placeCount', { count })}</span>
        <span className="category-cta">
          {t('home.browse')} <Arrow size={16} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
