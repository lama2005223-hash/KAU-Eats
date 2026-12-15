import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { normalizeText } from '../../utils/normalize.js';
import { ADMIN_PAGE_SIZE } from '../../utils/constants.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

/**
 * Generic searchable, paginated table.
 * columns: [{ key, header, render(row), className }]
 * searchText(row) → string used for the search box.
 */
export default function AdminTable({ rows, columns, searchText, filters, emptyText, caption, pageSize = ADMIN_PAGE_SIZE }) {
  const { t } = useTranslation();
  const { isRtl } = useLanguage();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return q ? rows.filter((r) => normalizeText(searchText(r)).includes(q)) : rows;
  }, [rows, query, searchText]);

  // Reset to the first page whenever the query or row set changes.
  const key = `${query}|${rows.length}`;
  if (key !== lastKey) {
    setLastKey(key);
    setPage(0);
  }

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);
  const Prev = isRtl ? ChevronRight : ChevronLeft;
  const Next = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="admin-table">
      <div className="admin-table-tools">
        <label className="menu-search">
          <span className="visually-hidden">{t('admin.search')}</span>
          <Search size={18} aria-hidden="true" />
          <input type="search" className="input" placeholder={t('admin.search')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {filters}
        <span className="muted" aria-live="polite">{t('admin.rowCount', { count: filtered.length })}</span>
      </div>
      <div className="table-wrap">
        <table className="table">
          <caption className="visually-hidden">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={c.className}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="table-empty">{emptyText || t('admin.noRows')}</td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.key} data-label={typeof c.header === 'string' ? c.header : ''} className={c.className}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="pagination" aria-label={t('admin.pagination')}>
          <button type="button" className="btn btn-ghost btn-sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
            <Prev size={16} aria-hidden="true" /> {t('common.previous')}
          </button>
          <span>{t('admin.pageOf', { page: current + 1, total: pages })}</span>
          <button type="button" className="btn btn-ghost btn-sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            {t('common.next')} <Next size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
