import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';
import { Link } from 'react-router-dom';

export function HeroPromos() {
  const { t } = useI18n();
  const { user } = useAuth();
  return (
    <aside className="hero-promos">
      <div className="hero-promo hero-promo--login">
        <span className="hero-promo__icon" aria-hidden="true">
          <Icon name="sparkle" size={22} />
        </span>
        <h3>{user ? t('nav.hello', { name: user.name }) : t('home.promoLogin')}</h3>
        <p>{user ? t('home.promoLoginDesc') : t('home.promoLoginDesc')}</p>
        <Link to={user ? '/account/orders' : '/login'}>
          {user ? t('nav.myOrders') : t('home.promoLoginCta')}
          <Icon name="arrow-right" size={15} />
        </Link>
      </div>

      <div className="hero-promo hero-promo--brand">
        <span className="hero-promo__icon" aria-hidden="true">
          <Icon name="leaf" size={22} />
        </span>
        <h3>{t('home.promoBrand')}</h3>
        <p>{t('home.promoBrandDesc')}</p>
        <Link to="/about">
          {t('home.promoBrandCta')}
          <Icon name="arrow-right" size={15} />
        </Link>
      </div>
    </aside>
  );
}
