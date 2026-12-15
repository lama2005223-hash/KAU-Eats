import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Mail, KeyRound, Pencil, MessageSquare, MessageSquareWarning, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { updateDisplayName, requestEmailChange, resetPassword } from '../services/authService.js';
import { fetchMyReviews } from '../services/reviewsService.js';
import { fetchMySuggestions } from '../services/suggestionsService.js';
import { errorKey } from '../utils/errors.js';
import { formatDate, initials, loc, toDate } from '../utils/format.js';
import { isValidEmail } from '../utils/validation.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import FormInput from '../components/common/FormInput.jsx';
import Modal from '../components/common/Modal.jsx';
import { RatingStars } from '../components/common/RatingStars.jsx';
import { LoadingSpinner, EmptyState } from '../components/common/States.jsx';

const byNewest = (a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0);

export default function Profile() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const { user, profile, displayName, refreshProfile, logout } = useAuth();
  const { favorites } = useFavorites();
  const { placeById, productById } = useData();
  const { showToast } = useToast();
  useDocumentTitle(t('nav.profile'));

  const [activity, setActivity] = useState({ loading: true, reviews: [], suggestions: [], error: false });
  const [nameOpen, setNameOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [name, setName] = useState('');
  const [nameErr, setNameErr] = useState('');
  const [emailForm, setEmailForm] = useState({ newEmail: '', currentPassword: '' });
  const [emailErr, setEmailErr] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMyReviews(user.uid), fetchMySuggestions(user.uid)])
      .then(([reviews, suggestions]) => {
        if (!cancelled) setActivity({ loading: false, reviews: reviews.sort(byNewest), suggestions: suggestions.sort(byNewest), error: false });
      })
      .catch(() => !cancelled && setActivity({ loading: false, reviews: [], suggestions: [], error: true }));
    return () => {
      cancelled = true;
    };
  }, [user.uid]);

  const favPlaces = favorites.filter((f) => f.itemType === 'place').length;
  const favProducts = favorites.filter((f) => f.itemType === 'product').length;

  const saveName = async (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2 || clean.length > 80) return setNameErr('validation.nameLength');
    setBusy(true);
    try {
      await updateDisplayName(clean);
      await refreshProfile();
      setNameOpen(false);
      showToast({ type: 'success', message: t('profile.updated') });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    } finally {
      setBusy(false);
    }
  };

  const saveEmail = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isValidEmail(emailForm.newEmail)) errs.newEmail = 'validation.email';
    if (!emailForm.currentPassword) errs.currentPassword = 'validation.required';
    setEmailErr(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await requestEmailChange(emailForm);
      setEmailOpen(false);
      setEmailForm({ newEmail: '', currentPassword: '' });
      showToast({ type: 'success', message: t('profile.emailVerificationSent', { email: emailForm.newEmail }), duration: 7000 });
    } catch (err) {
      const key = errorKey(err);
      if (key === 'errors.invalidCredentials') setEmailErr({ currentPassword: 'errors.wrongPassword' });
      else showToast({ type: 'error', message: t(key) });
    } finally {
      setBusy(false);
    }
  };

  const sendReset = async () => {
    try {
      await resetPassword(user.email);
      showToast({ type: 'success', message: t('auth.resetSent', { email: user.email }) });
    } catch (err) {
      showToast({ type: 'error', message: t(errorKey(err)) });
    }
  };

  const doLogout = async () => {
    await logout();
    showToast({ type: 'success', message: t('auth.loggedOut') });
    navigate('/');
  };

  return (
    <div className="container page">
      <section className="profile-card">
        <span className="avatar avatar-xl" aria-hidden="true">{initials(displayName)}</span>
        <div className="profile-info">
          <h1 className="page-title">{displayName}</h1>
          <p className="with-icon muted"><Mail size={16} aria-hidden="true" /> {profile?.email || user.email}</p>
          <p className="muted">{t('profile.memberSince', { date: formatDate(profile?.createdAt || user.metadata?.creationTime, lang) || '—' })}</p>
        </div>
        <div className="profile-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { setName(displayName); setNameErr(''); setNameOpen(true); }}>
            <Pencil size={15} aria-hidden="true" /> {t('profile.editName')}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEmailErr({}); setEmailOpen(true); }}>
            <Mail size={15} aria-hidden="true" /> {t('profile.changeEmail')}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={sendReset}>
            <KeyRound size={15} aria-hidden="true" /> {t('profile.resetPassword')}
          </button>
          <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={doLogout}>
            <LogOut size={15} aria-hidden="true" /> {t('nav.logout')}
          </button>
        </div>
      </section>

      <div className="stat-grid">
        <Link to="/favorites" className="stat-card">
          <Heart size={20} aria-hidden="true" />
          <span className="stat-value">{favPlaces}</span>
          <span className="stat-label">{t('profile.favPlaces')}</span>
        </Link>
        <Link to="/favorites" className="stat-card">
          <Heart size={20} aria-hidden="true" />
          <span className="stat-value">{favProducts}</span>
          <span className="stat-label">{t('profile.favProducts')}</span>
        </Link>
        <div className="stat-card">
          <MessageSquare size={20} aria-hidden="true" />
          <span className="stat-value">{activity.loading ? '…' : activity.reviews.length}</span>
          <span className="stat-label">{t('profile.reviewsCount')}</span>
        </div>
        <div className="stat-card">
          <MessageSquareWarning size={20} aria-hidden="true" />
          <span className="stat-value">{activity.loading ? '…' : activity.suggestions.length}</span>
          <span className="stat-label">{t('profile.suggestionsCount')}</span>
        </div>
      </div>

      <div className="split-2">
        <section className="section-card" aria-labelledby="my-reviews">
          <h2 id="my-reviews" className="section-title">{t('profile.myReviews')}</h2>
          {activity.loading ? (
            <LoadingSpinner inline />
          ) : activity.error ? (
            <p className="muted">{t('errors.loadMessage')}</p>
          ) : activity.reviews.length === 0 ? (
            <EmptyState icon={MessageSquare} title={t('profile.noReviews')} />
          ) : (
            <ul className="activity-list">
              {activity.reviews.map((r) => (
                <li key={r.id}>
                  <Link to={`/places/${r.placeId}#reviews`} className="text-link">{loc(placeById[r.placeId], 'name', lang) || t('profile.unavailablePlace')}</Link>
                  <RatingStars value={r.rating} showValue={false} size={14} />
                  {r.moderationStatus === 'hidden' && <span className="chip chip-warn chip-xs">{t('reviews.hiddenByModerator')}</span>}
                  {r.comment && <p className="muted clamp-2">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="section-card" aria-labelledby="my-suggestions">
          <div className="section-head">
            <h2 id="my-suggestions" className="section-title">{t('profile.mySuggestions')}</h2>
            <Link to="/suggest-update" className="btn btn-outline btn-sm">{t('nav.suggestUpdate')}</Link>
          </div>
          {activity.loading ? (
            <LoadingSpinner inline />
          ) : activity.suggestions.length === 0 ? (
            <EmptyState icon={MessageSquareWarning} title={t('profile.noSuggestions')} />
          ) : (
            <ul className="activity-list">
              {activity.suggestions.map((s) => (
                <li key={s.id}>
                  <div className="activity-row">
                    <strong>{t(`suggest.types.${s.correctionType}`)}</strong>
                    <span className={`status status-s-${s.status}`}>{t(`suggest.status.${s.status}`)}</span>
                  </div>
                  <p className="muted">
                    {loc(placeById[s.placeId], 'name', lang) || t('profile.unavailablePlace')}
                    {s.productId && productById[s.productId] ? ` · ${loc(productById[s.productId], 'name', lang)}` : ''}
                    {' · '}
                    {formatDate(s.createdAt, lang)}
                  </p>
                  {s.adminNotes && <p className="admin-note">{t('suggest.adminNote')}: {s.adminNotes}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal open={nameOpen} onClose={() => setNameOpen(false)} title={t('profile.editName')} size="sm">
        <form onSubmit={saveName} noValidate>
          <FormInput label={t('auth.fullName')} name="displayName" value={name} onChange={(e) => setName(e.target.value)} error={nameErr} required autoComplete="name" />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setNameOpen(false)}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button>
          </div>
        </form>
      </Modal>

      <Modal open={emailOpen} onClose={() => setEmailOpen(false)} title={t('profile.changeEmail')} size="sm">
        <form onSubmit={saveEmail} noValidate>
          <p className="muted">{t('profile.emailChangeHelp')}</p>
          <FormInput label={t('profile.newEmail')} name="newEmail" type="email" icon={Mail} value={emailForm.newEmail} onChange={(e) => setEmailForm((f) => ({ ...f, newEmail: e.target.value }))} error={emailErr.newEmail} required autoComplete="email" />
          <FormInput label={t('profile.currentPassword')} name="currentPassword" type="password" icon={Lock} value={emailForm.currentPassword} onChange={(e) => setEmailForm((f) => ({ ...f, currentPassword: e.target.value }))} error={emailErr.currentPassword} required autoComplete="current-password" />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setEmailOpen(false)}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? t('common.sending') : t('profile.sendVerification')}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
