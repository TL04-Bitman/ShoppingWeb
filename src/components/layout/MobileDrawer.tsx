import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { categories } from '@/data/categories';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { useEscapeKey, useLockBodyScroll } from '@/hooks/ui';
import { Icon } from '@/components/ui/Icon';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { SearchBox } from '@/components/layout/SearchBox';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const { t, tx } = useI18n();
  const { user, logout } = useAuth();
  const [expanded, setExpanded] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useLockBodyScroll(open);
  useEscapeKey(onClose, open);

  useEffect(() => {
    if (!open) {
      setExpanded(null);
      return;
    }
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(timer);
      previous?.focus();
    };
  }, [open]);

  return (
    <div className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer__overlay" onClick={onClose} aria-hidden="true" />
      <aside className="drawer__panel" role="dialog" aria-modal="true" aria-label={t('nav.openMenu')}>
        <div className="drawer__header">
          <Link to="/" className="brand brand--drawer" onClick={onClose}>
            <span className="brand__mark" aria-hidden="true">
              好
            </span>
            <span className="brand__text">
              <strong>{t('brand.name')}</strong>
              <small>{t('brand.tagline')}</small>
            </span>
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t('nav.closeMenu')}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="drawer__body">
          <SearchBox onNavigate={onClose} />

          {user ? (
            <div className="drawer__account">
              <span className="drawer__account-name">
                <Icon name="user" size={18} />
                {user.name}
              </span>
              <button type="button" className="link-button" onClick={() => { logout(); onClose(); }}>
                {t('common.logout')}
              </button>
            </div>
          ) : (
            <Link to="/login" className="drawer__login" onClick={onClose}>
              <Icon name="user" size={18} />
              {t('nav.login')}
              <Icon name="arrow-right" size={16} />
            </Link>
          )}

          <nav className="drawer__nav" aria-label={t('nav.categories')}>
            <div className="drawer__nav-head">
              <span>{t('nav.categories')}</span>
              <Link to="/search" onClick={onClose}>
                {t('nav.allProducts')}
              </Link>
            </div>
            <ul className="drawer__categories">
              {categories.map((category) => {
                const isOpen = expanded === category.slug;
                return (
                  <li key={category.slug}>
                    <div className="drawer__category-row">
                      <Link
                        to={`/category/${category.slug}`}
                        className="drawer__category-link"
                        onClick={onClose}
                      >
                        <span className="drawer__category-icon" aria-hidden="true">
                          <Icon name={category.icon} size={18} />
                        </span>
                        {tx(category.name)}
                      </Link>
                      <button
                        type="button"
                        className={`drawer__expand${isOpen ? ' is-open' : ''}`}
                        aria-expanded={isOpen}
                        aria-label={`${t('home.subcategory')} · ${tx(category.name)}`}
                        onClick={() => setExpanded(isOpen ? null : category.slug)}
                      >
                        <Icon name="chevron-down" size={16} />
                      </button>
                    </div>
                    {isOpen ? (
                      <ul className="drawer__subs">
                        {category.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              to={`/category/${category.slug}?sub=${sub.slug}`}
                              onClick={onClose}
                            >
                              {tx(sub.name)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="drawer__quick">
            <Link to="/account/orders" onClick={onClose}>
              <Icon name="package" size={18} />
              {t('nav.myOrders')}
            </Link>
            <Link to="/contact" onClick={onClose}>
              <Icon name="headset" size={18} />
              {t('nav.contact')}
            </Link>
            <Link to="/about" onClick={onClose}>
              <Icon name="leaf" size={18} />
              {t('nav.about')}
            </Link>
          </div>
        </div>

        <div className="drawer__footer">
          <LanguageSwitch />
          <span className="drawer__hotline">{t('nav.serviceTime')}</span>
        </div>
      </aside>
    </div>
  );
}
