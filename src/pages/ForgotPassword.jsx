import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MailCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import AuthShell from '../components/layout/AuthShell.jsx';
import FormInput from '../components/common/FormInput.jsx';
import { resetPassword } from '../services/authService.js';
import { isValidEmail } from '../utils/validation.js';
import { errorKey } from '../utils/errors.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useDocumentTitle(t('auth.resetTitle'));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!email.trim()) return setError('validation.required');
    if (!isValidEmail(email)) return setError('validation.email');
    setError('');
    setBusy(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      const key = errorKey(err);
      // Do not reveal whether an account exists for this email.
      if (key === 'errors.invalidCredentials') setSent(true);
      else setFormError(t(key));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.resetTitle')}
      subtitle={sent ? null : t('auth.resetSubtitle')}
      footer={<Link to="/login" className="text-link">{t('auth.backToLogin')}</Link>}
    >
      {sent ? (
        <div className="state-box" role="status">
          <span className="state-icon"><MailCheck size={28} aria-hidden="true" /></span>
          <h2 className="sub-title">{t('auth.resetSentTitle')}</h2>
          <p>{t('auth.resetSent', { email })}</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="auth-form">
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <FormInput label={t('auth.email')} name="email" type="email" autoComplete="email" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} error={error} required />
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? t('common.sending') : t('auth.sendReset')}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
