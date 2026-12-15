import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { readLocal, writeLocal } from '../utils/storage.js';
import { COMPARE_LIMIT } from '../utils/constants.js';
import { useToast } from './ToastContext.jsx';

const CompareContext = createContext(null);

/** Temporary comparison list (product ids), persisted locally. */
export function CompareProvider({ children }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [ids, setIds] = useState(() => {
    const saved = readLocal('compare', []);
    return Array.isArray(saved) ? saved.slice(0, COMPARE_LIMIT) : [];
  });

  useEffect(() => writeLocal('compare', ids), [ids]);

  const isCompared = useCallback((id) => ids.includes(id), [ids]);

  const toggleCompare = useCallback(
    (id) => {
      if (ids.includes(id)) {
        setIds(ids.filter((x) => x !== id));
        showToast({ type: 'info', message: t('compare.removed') });
      } else if (ids.length >= COMPARE_LIMIT) {
        showToast({ type: 'error', message: t('compare.limit', { count: COMPARE_LIMIT }) });
      } else {
        setIds([...ids, id]);
        showToast({ type: 'success', message: t('compare.added') });
      }
    },
    [ids, showToast, t],
  );

  const add = useCallback((id) => setIds((list) => (list.includes(id) || list.length >= COMPARE_LIMIT ? list : [...list, id])), []);
  const remove = useCallback((id) => setIds((list) => list.filter((x) => x !== id)), []);
  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(() => ({ ids, isCompared, toggleCompare, add, remove, clear }), [ids, isCompared, toggleCompare, add, remove, clear]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
