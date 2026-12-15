import { History, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function RecentSearches({ id, items, activeIndex, onSelect, onRemove, onClear }) {
  const { t } = useTranslation();
  return (
    <div className="recent">
      <div className="recent-head">
        <span>{t('search.recent')}</span>
        <button
          type="button"
          className="link-btn"
          onMouseDown={(e) => {
            e.preventDefault();
            onClear();
          }}
        >
          {t('search.clearHistory')}
        </button>
      </div>
      <ul id={id} role="listbox" className="suggestions" aria-label={t('search.recent')}>
        {items.map((term, i) => (
          <li
            key={term}
            id={`${id}-opt-${i}`}
            role="option"
            aria-selected={i === activeIndex}
            className={`suggestion ${i === activeIndex ? 'is-active' : ''}`}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(term);
            }}
          >
            <span className="suggestion-icon">
              <History size={16} aria-hidden="true" />
            </span>
            <span className="suggestion-text">
              <span className="suggestion-label">{term}</span>
            </span>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              tabIndex={-1}
              aria-label={t('search.removeRecent', { term })}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemove(term);
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
