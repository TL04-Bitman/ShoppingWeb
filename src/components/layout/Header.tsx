import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { categories } from '@/data/categories';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useI18n } from '@/contexts/I18nContext';
import { useToast } from '@/contexts/ToastContext';
import { useEscapeKey } from '@/hooks/ui';
import { Icon } from '@/components/ui/Icon';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { SearchBox } from '@/components/layout/SearchBox';
import { MobileDrawer } from '@/components/layout/MobileDrawer';

export function Header() {
  const { t, tx } = useI18n();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { showToast } = useToast();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    setMegaOpen(false);
  }, [location.pathname, location.search]);

  useEscapeKey(() => setMegaOpen(false), megaOpen);

  const handleLogout = () => {
    logout();
    showToast(t('login.loggedOut'));
  };

  return (
    <>
      <header className="site-header">
        <div className="utility-bar">
          <div className="container utility-bar__inner">
            <p className="utility-bar__notice">
              <Icon name="shield" size={14} />
              {t('utility.notice')}
            </p>
            <div className="utility-bar__links">
              <Link to="/account/orders">{t('nav.orders')}</Link>
              <Link to="/contact">{t('utility.help')}</Link>
              <span className="utility-bar__divider" aria-hidden="true" />
              <LanguageSwitch />
            </div>
          </div>
        </div>

        <div className="header-main container">
          <button
            type="button"
            className="icon-button header-main__menu"
            aria-label={t('nav.openMenu')}
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="menu" size={22} />
          </button>

          <Link className="brand" to="/" aria-label={`${t('brand.name')} · ${t('brand.tagline')}`}>
            <span className="brand__mark" aria-hidden="true">
              好
            </span>
            <span className="brand__text">
              <strong>{t('brand.name')}</strong>
              <small>{t('brand.tagline')}</small>
            </span>
          </Link>

          <div className="header-main__search">
            <SearchBox />
          </div>

          <div className="header-actions">
            <Link className="header-user" to={user ? '/account/orders' : '/login'}>
              <span className="header-user__icon" aria-hidden="true">
                <Icon name="user" size={22} />
              </span>
              <span className="header-user__text">
                <strong>{user ? user.name : t('nav.login')}</strong>
                <small>{user ? t('nav.myOrders') : t('nav.loginSub')}</small>
              </span>
            </Link>

            <Link
              className="header-cart"
              to="/cart"
              aria-label={`${t('nav.cart')} · ${t('cart.count', { count })}`}
            >
              <span className="header-cart__icon" aria-hidden="true">
                <Icon name="cart" size={24} />
                {count > 0 ? (
                  <span className="header-cart__badge">{count > 99 ? '99+' : count}</span>
                ) : null}
              </span>
              <span className="header-cart__text">
                <strong>{t('nav.cart')}</strong>
                <small>{t('cart.count', { count })}</small>
              </span>
            </Link>

            {user ? (
              <button
                type="button"
                className="icon-button header-logout"
                onClick={handleLogout}
                aria-label={t('common.logout')}
                title={t('common.logout')}
              >
                <Icon name="logout" size={18} />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <nav className="site-nav" aria-label={t('nav.categories')}>
        <div className="container site-nav__inner">
          <div
            className="nav-all"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setMegaOpen(false);
              }
            }}
          >
            <button
              type="button"
              className="nav-all__button"
              aria-expanded={megaOpen}
              aria-controls="mega-menu"
              onClick={() => setMegaOpen((open) => !open)}
              onFocus={() => setMegaOpen(true)}
            >
              <Icon name="menu" size={18} />
              {t('nav.allCategories')}
              <Icon name="chevron-down" size={14} className={megaOpen ? 'is-rotated' : undefined} />
            </button>

            {megaOpen ? (
              <div className="mega-menu" id="mega-menu">
                <div className="mega-menu__grid">
                  {categories.map((category) => (
                    <div className="mega-menu__column" key={category.slug}>
                      <Link
                        className="mega-menu__category"
                        to={`/category/${category.slug}`}
                        onClick={() => setMegaOpen(false)}
                      >
                        <span className="mega-menu__icon" aria-hidden="true">
                          <Icon name={category.icon} size={20} />
                        </span>
                        <span>
                          <strong>{tx(category.name)}</strong>
                          <small>{tx(category.tagline)}</small>
                        </span>
                      </Link>
                      <ul className="mega-menu__subs">
                        {category.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              to={`/category/${category.slug}?sub=${sub.slug}`}
                              onClick={() => setMegaOpen(false)}
                            >
                              {tx(sub.name)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mega-menu__footer">
                  <Link to="/search" onClick={() => setMegaOpen(false)}>
                    {t('nav.allProducts')}
                    <Icon name="arrow-right" size={15} />
                  </Link>
                  <span>{t('brand.tagline')}</span>
                </div>
              </div>
            ) : null}
          </div>

          <ul className="site-nav__links">
            {categories.slice(0, 6).map((category) => (
              <li key={category.slug}>
                <Link to={`/category/${category.slug}`}>{tx(category.name)}</Link>
              </li>
            ))}
          </ul>

          <div className="site-nav__side">
            <Link to="/about">{t('nav.about')}</Link>
            <Link to="/contact">{t('nav.contact')}</Link>
          </div>
        </div>
      </nav>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
