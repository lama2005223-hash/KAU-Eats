import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AuthShell from '../components/layout/AuthShell.jsx';
import FormInput from '../components/common/FormInput.jsx';
import { register } from '../services/authService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateRegister } from '../utils/validation.js';
import { errorKey } from '../utils/errors.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { redirectTarget } from '../utils/redirect.js';

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, initializing, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  useDocumentTitle(t('auth.registerTitle'));

  if (!initializing && isAuthenticated && !busy) return <Navigate to={redirectTarget(location.state)} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = validateRegister(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await register(form);
      await refreshProfile(); // pick up the display name set after account creation
      showToast({ type: 'success', message: t('auth.registered') });
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      const key = errorKey(err);
      if (key === 'errors.emailInUse') setErrors({ email: key });
      else setFormError(t(key));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      footer={
        <p>
          {t('auth.haveAccount')} <Link to="/login" state={location.state} className="text-link">{t('auth.login')}</Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="auth-form">
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <FormInput label={t('auth.fullName')} name="fullName" autoComplete="name" icon={User} value={form.fullName} onChange={set('fullName')} error={errors.fullName} required />
        <FormInput label={t('auth.email')} name="email" type="email" autoComplete="email" icon={Mail} value={form.email} onChange={set('email')} error={errors.email} required />
        <FormInput label={t('auth.password')} name="password" type="password" autoComplete="new-password" icon={Lock} value={form.password} onChange={set('password')} error={errors.password} hint={t('auth.passwordHint')} required />
        <FormInput label={t('auth.confirmPassword')} name="confirmPassword" type="password" autoComplete="new-password" icon={Lock} value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} required />
        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
          {busy ? t('auth.creating') : t('auth.createAccount')}
        </button>
        <p className="fine-print">{t('auth.privacyNote')}</p>
      </form>
    </AuthShell>
  );
}
