import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useFavorites } from '../../context/FavoritesContext.jsx';

export default function FavoriteButton({ type, id, name, variant = 'floating' }) {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite, isPending } = useFavorites();
  const active = isFavorite(type, id);
  const busy = isPending(type, id);
  const label = active ? t('favorites.removeLabel', { name }) : t('favorites.addLabel', { name });
  return (
    <button
      type="button"
      className={`fav-btn fav-${variant} ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      aria-label={label}
      title={label}
      disabled={busy}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(type, id);
      }}
    >
      <Heart size={18} aria-hidden="true" />
      {variant === 'labelled' && <span>{active ? t('favorites.saved') : t('favorites.save')}</span>}
    </button>
  );
}
