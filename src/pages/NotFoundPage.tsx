import { Link } from 'react-router-dom';
import { useI18n } from '@/contexts/I18nContext';
import { usePageTitle } from '@/hooks/ui';
import { Icon } from '@/components/ui/Icon';

export function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle(t('meta.notfound'));

  return (
    <div className="container page page--notfound">
      <div className="notfound">
        <p className="notfound__code" aria-hidden="true">
          404
        </p>
        <span className="notfound__icon" aria-hidden="true">
          <Icon name="alert" size={28} />
        </span>
        <h1>{t('notfound.title')}</h1>
        <p>{t('notfound.desc')}</p>
        <div className="notfound__actions">
          <Link className="btn btn--primary" to="/">
            {t('notfound.home')}
          </Link>
          <Link className="btn btn--ghost" to="/search">
            {t('notfound.shop')}
          </Link>
        </div>
      </div>
    </div>
  );
}
