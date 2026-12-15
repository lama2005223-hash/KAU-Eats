import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AuthShell from '../components/layout/AuthShell.jsx';
import FormInput from '../components/common/FormInput.jsx';
import { login } from '../services/authService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateLogin } from '../utils/validation.js';
import { errorKey } from '../utils/errors.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { redirectTarget } from '../utils/redirect.js';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, initializing } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  useDocumentTitle(t('auth.loginTitle'));

  if (!initializing && isAuthenticated && !busy) return <Navigate to={redirectTarget(location.state)} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = validateLogin(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await login(form);
      showToast({ type: 'success', message: t('auth.welcomeBack') });
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      setFormError(t(errorKey(err)));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.loginTitle')}
      subtitle={t('auth.loginSubtitle')}
      footer={
        <p>
          {t('auth.noAccount')} <Link to="/register" state={location.state} className="text-link">{t('auth.createAccount')}</Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="auth-form">
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <FormInput label={t('auth.email')} name="email" type="email" autoComplete="email" icon={Mail} value={form.email} onChange={set('email')} error={errors.email} required />
        <FormInput label={t('auth.password')} name="password" type="password" autoComplete="current-password" icon={Lock} value={form.password} onChange={set('password')} error={errors.password} required />
        <div className="auth-row">
          <label className="checkbox">
            <input type="checkbox" checked={form.remember} onChange={set('remember')} /> {t('auth.rememberMe')}
          </label>
          <Link to="/forgot-password" className="text-link">{t('auth.forgot')}</Link>
        </div>
        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
          {busy ? t('auth.signingIn') : t('auth.login')}
        </button>
      </form>
    </AuthShell>
  );
}
