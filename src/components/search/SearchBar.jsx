import { useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../context/DataContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import useRecentSearches from '../../hooks/useRecentSearches.js';
import { getSuggestions } from '../../utils/search.js';
import SearchSuggestions from './SearchSuggestions.jsx';
import RecentSearches from './RecentSearches.jsx';

/**
 * Accessible combobox search (WAI-ARIA 1.2 pattern):
 * debounced autocomplete grouped by kind, ↑/↓/Enter/Escape keyboard support,
 * and recent searches when the field is focused and empty.
 */
export default function SearchBar({ value, onChange, onSubmit, size = 'default', autoFocus = false, label }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const { searchIndex, buildings } = useData();
  const { recent, add, remove, clear } = useRecentSearches();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef(null);
  const listId = useId();
  const inputId = useId();
  const debounced = useDebounce(value, 180);

  const suggestions = useMemo(
    () => (debounced.trim() ? getSuggestions(searchIndex, debounced, { lang, buildings, t }) : []),
    [debounced, searchIndex, lang, buildings, t],
  );
  const showRecent = open && !value.trim() && recent.length > 0;
  const showSuggestions = open && value.trim() && suggestions.length > 0;
  const options = showSuggestions ? suggestions : showRecent ? recent.map((r) => ({ kind: 'recent', id: r, label: r, value: r })) : [];

  const submit = (term) => {
    const clean = term.trim();
    setOpen(false);
    setActive(-1);
    if (clean) add(clean);
    onSubmit?.(clean);
  };

  const choose = (opt) => {
    if (opt.kind === 'place') {
      add(opt.value);
      setOpen(false);
      navigate(`/places/${opt.id}`);
      return;
    }
    onChange(opt.value);
    submit(opt.value);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (options.length ? (i + 1) % options.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (options.length ? (i - 1 + options.length) % options.length : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && active >= 0 && options[active]) choose(options[active]);
      else submit(value);
    } else if (e.key === 'Delete' && showRecent && active >= 0 && options[active]) {
      // Keyboard removal of an individual recent search.
      e.preventDefault();
      remove(options[active].value);
      setActive(-1);
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      } else if (value) onChange('');
    }
  };

  const activeId = active >= 0 && options[active] ? `${listId}-opt-${active}` : undefined;

  return (
    <div className={`searchbar searchbar-${size}`} role="search">
      <label htmlFor={inputId} className="visually-hidden">
        {label || t('search.label')}
      </label>
      <div className="searchbar-field">
        <Search className="searchbar-icon" size={size === 'hero' ? 22 : 20} aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={Boolean(showSuggestions || showRecent)}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={t('search.placeholder')}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
        />
        {value && (
          <button
            type="button"
            className="icon-btn icon-btn-sm searchbar-clear"
            aria-label={t('search.clear')}
            onClick={() => {
              onChange('');
              onSubmit?.('');
              inputRef.current?.focus();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
        <button type="button" className="btn btn-primary searchbar-submit" onClick={() => submit(value)}>
          {t('search.submit')}
        </button>
      </div>
      <div className="searchbar-popover" hidden={!(showSuggestions || showRecent)}>
        {showSuggestions && (
          <SearchSuggestions id={listId} items={suggestions} activeIndex={active} onSelect={choose} onHover={setActive} />
        )}
        {showRecent && (
          <RecentSearches
            id={listId}
            items={recent}
            activeIndex={active}
            onSelect={(term) => choose({ kind: 'recent', value: term })}
            onRemove={remove}
            onClear={clear}
          />
        )}
      </div>
      {!showSuggestions && !showRecent && <ul id={listId} role="listbox" hidden aria-label={t('search.suggestions')} />}
      <p className="visually-hidden" aria-live="polite">
        {open && value.trim() ? t('search.suggestionCount', { count: suggestions.length }) : ''}
      </p>
    </div>
  );
}
