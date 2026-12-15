import { Store, CupSoda, Tag, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const KIND_ICON = { place: Store, product: CupSoda, category: Tag, location: MapPin };

export default function SearchSuggestions({ id, items, activeIndex, onSelect, onHover }) {
  const { t } = useTranslation();
  return (
    <ul id={id} role="listbox" className="suggestions" aria-label={t('search.suggestions')}>
      {items.map((s, i) => {
        const Icon = KIND_ICON[s.kind] || Tag;
        return (
          <li
            key={`${s.kind}-${s.id}`}
            id={`${id}-opt-${i}`}
            role="option"
            aria-selected={i === activeIndex}
            className={`suggestion ${i === activeIndex ? 'is-active' : ''}`}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(s);
            }}
            onMouseEnter={() => onHover(i)}
          >
            <span className={`suggestion-icon kind-${s.kind}`}>
              <Icon size={16} aria-hidden="true" />
            </span>
            <span className="suggestion-text">
              <span className="suggestion-label">{s.label}</span>
              {s.sublabel && <span className="suggestion-sub">{s.sublabel}</span>}
            </span>
            <span className="suggestion-kind">{t(`search.kinds.${s.kind}`)}</span>
          </li>
        );
      })}
    </ul>
  );
}
