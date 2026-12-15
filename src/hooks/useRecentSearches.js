import { useCallback, useState } from 'react';
import { readLocal, writeLocal } from '../utils/storage.js';
import { RECENT_SEARCH_LIMIT } from '../utils/constants.js';
import { normalizeText } from '../utils/normalize.js';

/** Recent search terms stored locally (most recent first, de-duplicated, capped). */
export function addRecent(list, term, limit = RECENT_SEARCH_LIMIT) {
  const clean = term.trim();
  if (!clean) return list;
  const key = normalizeText(clean);
  return [clean, ...list.filter((x) => normalizeText(x) !== key)].slice(0, limit);
}

export default function useRecentSearches() {
  const [recent, setRecent] = useState(() => {
    const saved = readLocal('recentSearches', []);
    return Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : [];
  });

  const update = useCallback((fn) => {
    setRecent((prev) => {
      const next = fn(prev);
      writeLocal('recentSearches', next);
      return next;
    });
  }, []);

  const add = useCallback((term) => update((l) => addRecent(l, term)), [update]);
  const remove = useCallback((term) => update((l) => l.filter((x) => x !== term)), [update]);
  const clear = useCallback(() => update(() => []), [update]);

  return { recent, add, remove, clear };
}
