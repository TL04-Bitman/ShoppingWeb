import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle } from '@/hooks/ui';
import { Icon } from '@/components/ui/Icon';

const DEMO_CODE = '123456';

type LoginMethod = 'email' | 'phone';

interface LoginErrors {
  account?: string;
  code?: string;
  agree?: string;
}

export function LoginPage() {
  const { t } = useI18n();
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [method, setMethod] = useState<LoginMethod>('email');
  const [account, setAccount] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});

  usePageTitle(t('meta.login'));

  const rawRedirect = searchParams.get('redirect');
  const redirect =
    rawRedirect &&
    rawRedirect.startsWith('/') &&
    !rawRedirect.startsWith('//') &&
    !rawRedirect.startsWith('/login')
      ? rawRedirect
      : '/';

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const isValidAccount = (value: string): boolean => {
    if (method === 'email') {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    }
    return /^1[3-9]\d{9}$/.test(value.trim());
  };

  const switchMethod = (next: LoginMethod) => {
    setMethod(next);
    setAccount('');
    setCode('');
    setCodeSent(false);
    setCooldown(0);
    setErrors({});
  };

  const handleSendCode = () => {
    if (!isValidAccount(account)) {
      setErrors({ account: method === 'email' ? t('login.invalidEmail') : t('login.invalidPhone') });
      return;
    }
    setErrors({});
    setCodeSent(true);
    setCooldown(60);
    showToast(t('login.sent', { code: DEMO_CODE }), 'success');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: LoginErrors = {};
    if (!isValidAccount(account)) {
      nextErrors.account = method === 'email' ? t('login.invalidEmail') : t('login.invalidPhone');
    }
    if (!/^\d{6}$/.test(code)) {
      nextErrors.code = t('login.codeFormat');
    } else if (code !== DEMO_CODE) {
      nextErrors.code = t('login.codeWrong');
    }
    if (!agree) {
      nextErrors.agree = t('login.agreeRequired');
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    login(account.trim(), method);
    showToast(t('login.success'), 'success');
    navigate(redirect, { replace: true });
  };

  if (user) {
    return <Navigate to={redirect} replace />;
  }

  return (
    <div className="container page page--login">
      <div className="login-shell">
        <aside className="login-aside">
          <span className="login-aside__mark" aria-hidden="true">
            好
          </span>
          <p className="eyebrow">{t('brand.english')}</p>
          <p className="login-aside__title">{t('login.panelTitle')}</p>
          <p className="login-aside__desc">{t('login.panelDesc')}</p>
          <ul className="login-aside__points">
            <li>
              <Icon name="check" size={16} />
              {t('login.point1')}
            </li>
            <li>
              <Icon name="check" size={16} />
              {t('login.point2')}
            </li>
            <li>
              <Icon name="check" size={16} />
              {t('login.point3')}
            </li>
          </ul>
          <p className="login-aside__tip">{t('login.demoTip')}</p>
        </aside>

        <div className="login-panel">
          <div className="login-panel__head">
            <h1>{t('login.title')}</h1>
            <p>{t('login.subtitle')}</p>
          </div>

          <div className="login-tabs" role="group" aria-label={t('login.title')}>
            <button
              type="button"
              aria-pressed={method === 'email'}
              className={method === 'email' ? 'is-active' : undefined}
              onClick={() => switchMethod('email')}
            >
              {t('login.emailTab')}
            </button>
            <button
              type="button"
              aria-pressed={method === 'phone'}
              className={method === 'phone' ? 'is-active' : undefined}
              onClick={() => switchMethod('phone')}
            >
              {t('login.phoneTab')}
            </button>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <label className={`field${errors.account ? ' has-error' : ''}`}>
              <span className="field__label">
                {method === 'email' ? t('login.email') : t('login.phone')}
              </span>
              <span className="field__control">
                <Icon name={method === 'email' ? 'mail' : 'phone'} size={16} />
                <input
                  type={method === 'email' ? 'email' : 'tel'}
                  value={account}
                  onChange={(event) => setAccount(event.target.value)}
                  placeholder={
                    method === 'email' ? t('login.emailPlaceholder') : t('login.phonePlaceholder')
                  }
                  autoComplete={method === 'email' ? 'email' : 'tel'}
                  inputMode={method === 'phone' ? 'tel' : 'email'}
                  aria-invalid={Boolean(errors.account)}
                />
              </span>
              {errors.account ? <span className="field__error">{errors.account}</span> : null}
            </label>

            <label className={`field${errors.code ? ' has-error' : ''}`}>
              <span className="field__label">{t('login.code')}</span>
              <span className="code-row">
                <input
                  type="text"
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/[^\d]/g, ''))}
                  placeholder={t('login.codePlaceholder')}
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  aria-invalid={Boolean(errors.code)}
                />
                <button
                  type="button"
                  className="btn btn--ghost code-row__button"
                  onClick={handleSendCode}
                  disabled={cooldown > 0}
                >
                  {cooldown > 0 ? t('login.resend', { seconds: cooldown }) : t('login.send')}
                </button>
              </span>
              {errors.code ? <span className="field__error">{errors.code}</span> : null}
            </label>

            <p className="form-hint">
              {codeSent
                ? `${t('login.demoTip')} · ${t('login.accountNote')}`
                : t('login.demoTip')}
            </p>

            <label className={`check login-agree${errors.agree ? ' has-error' : ''}`}>
              <input
                type="checkbox"
                checked={agree}
                onChange={(event) => setAgree(event.target.checked)}
              />
              <span>
                {t('login.agree')}{' '}
                <Link
                  to="/policies/terms"
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => event.stopPropagation()}
                >
                  {t('checkout.agreeTerms')}
                </Link>{' '}
                {t('checkout.agreeAnd')}{' '}
                <Link
                  to="/policies/privacy"
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => event.stopPropagation()}
                >
                  {t('checkout.agreePrivacy')}
                </Link>
              </span>
            </label>
            {errors.agree ? <p className="form-error">{errors.agree}</p> : null}

            <button type="submit" className="btn btn--primary btn--lg btn--block">
              {t('login.submit')}
            </button>
          </form>

          <div className="login-panel__foot">
            <Link to="/">{t('login.backHome')}</Link>
            <Link to="/contact">{t('contact.title')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
