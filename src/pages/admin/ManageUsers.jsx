import { useState } from 'react';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from './AdminLayout.jsx';
import AdminTable from '../../components/admin/AdminTable.jsx';
import { ConfirmDialog } from '../../components/common/Modal.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { setUserRole } from '../../services/usersService.js';
import { errorKey } from '../../utils/errors.js';
import { formatDate, toDate } from '../../utils/format.js';

/**
 * User directory from Firestore profiles. Role changes go through the admin-only
 * `setUserRole` Cloud Function, because custom claims can only be set server-side.
 */
export default function ManageUsers() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { users, reload } = useAdmin();
  const { user: me } = useAuth();
  const { showToast } = useToast();
  const [roleFilter, setRoleFilter] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const rows = users
    .filter((u) => !roleFilter || (u.role || 'user') === roleFilter)
    .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0));

  const changeRole = async () => {
    setBusy(true);
    try {
      await setUserRole(confirm.user.id, confirm.role);
      await reload('users');
      showToast({ type: 'success', message: t('admin.roleChanged') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1 className="page-title">{t('admin.nav.users')}</h1>
        <p className="page-sub">{t('admin.usersSub')}</p>
      </header>
      <section className="section-card">
        <AdminTable
          rows={rows}
          caption={t('admin.nav.users')}
          searchText={(u) => `${u.displayName} ${u.email}`}
          filters={
            <select className="input select input-sm" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label={t('admin.role')}>
              <option value="">{t('admin.allRoles')}</option>
              <option value="user">{t('admin.roles.user')}</option>
              <option value="admin">{t('admin.roles.admin')}</option>
            </select>
          }
          columns={[
            { key: 'name', header: t('auth.fullName'), render: (u) => <strong>{u.displayName}</strong> },
            { key: 'email', header: t('auth.email'), render: (u) => <span className="break">{u.email}</span> },
            { key: 'date', header: t('admin.registered'), render: (u) => formatDate(u.createdAt, lang) || '—' },
            { key: 'role', header: t('admin.role'), render: (u) => <span className={`chip chip-xs ${u.role === 'admin' ? 'chip-gold' : 'chip-soft'}`}>{t(`admin.roles.${u.role || 'user'}`)}</span> },
            {
              key: 'actions', header: t('common.actions'), className: 'col-actions',
              render: (u) =>
                u.id === me?.uid ? <span className="muted">{t('admin.you')}</span> : u.role === 'admin' ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm({ user: u, role: 'user' })}><ShieldOff size={15} aria-hidden="true" /> {t('admin.revokeAdmin')}</button>
                ) : (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirm({ user: u, role: 'admin' })}><ShieldCheck size={15} aria-hidden="true" /> {t('admin.makeAdmin')}</button>
                ),
            },
          ]}
        />
        <p className="fine-print">{t('admin.roleNote')}</p>
      </section>
      <ConfirmDialog
        open={Boolean(confirm)}
        title={t('admin.confirmRoleTitle')}
        message={t(confirm?.role === 'admin' ? 'admin.confirmMakeAdmin' : 'admin.confirmRevokeAdmin', { name: confirm?.user.displayName })}
        danger={confirm?.role === 'admin'}
        busy={busy}
        onConfirm={changeRole}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
