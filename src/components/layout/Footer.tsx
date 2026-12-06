import { Link } from 'react-router-dom';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';
import { LanguageSwitch } from '@/components/LanguageSwitch';

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link className="brand brand--footer" to="/">
            <span className="brand__mark" aria-hidden="true">
              好
            </span>
            <span className="brand__text">
              <strong>{t('brand.name')}</strong>
              <small>{t('brand.english')}</small>
            </span>
          </Link>
          <p className="footer-brand__desc">{t('footer.aboutDesc')}</p>
          <div className="footer-hotline">
            <span className="footer-hotline__icon" aria-hidden="true">
              <Icon name="headset" size={22} />
            </span>
            <div>
              <small>{t('footer.hotline')}</small>
              <strong>400-800-2025</strong>
            </div>
          </div>
          <p className="footer-brand__hours">
            {t('footer.hours')} · {t('nav.serviceTime')}
          </p>
        </div>

        <nav className="footer-cols" aria-label={t('footer.guide')}>
          <div className="footer-col">
            <h3>{t('footer.guide')}</h3>
            <ul>
              <li>
                <Link to="/contact#faq">{t('footer.guideFlow')}</Link>
              </li>
              <li>
                <Link to="/contact#faq">{t('footer.guideFaq')}</Link>
              </li>
              <li>
                <Link to="/login">{t('footer.guideLogin')}</Link>
              </li>
              <li>
                <Link to="/account/orders">{t('footer.guideOrders')}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t('footer.deliveryTitle')}</h3>
            <ul>
              <li>
                <Link to="/policies/aftersales#delivery">{t('footer.deliveryStandard')}</Link>
              </li>
              <li>
                <Link to="/policies/aftersales#delivery">{t('footer.deliveryArea')}</Link>
              </li>
              <li>
                <Link to="/policies/aftersales#delivery">{t('footer.deliveryFee')}</Link>
              </li>
              <li>
                <Link to="/contact#faq">{t('footer.paymentOnline')}</Link>
              </li>
              <li>
                <Link to="/contact#faq">{t('footer.paymentCod')}</Link>
              </li>
              <li>
                <Link to="/contact#faq">{t('footer.paymentInvoice')}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t('footer.serviceTitle')}</h3>
            <ul>
              <li>
                <Link to="/policies/aftersales">{t('footer.servicePolicy')}</Link>
              </li>
              <li>
                <Link to="/contact#aftersales">{t('footer.serviceReturns')}</Link>
              </li>
              <li>
                <Link to="/contact">{t('footer.serviceContact')}</Link>
              </li>
              <li>
                <Link to="/policies/privacy">{t('footer.privacy')}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t('footer.aboutTitle')}</h3>
            <ul>
              <li>
                <Link to="/about">{t('footer.story')}</Link>
              </li>
              <li>
                <Link to="/contact">{t('footer.contact')}</Link>
              </li>
              <li>
                <Link to="/policies/terms">{t('footer.terms')}</Link>
              </li>
              <li>
                <Link to="/search">{t('nav.allProducts')}</Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="container footer-bottom">
        <div className="footer-bottom__left">
          <LanguageSwitch />
          <span className="footer-bottom__divider" aria-hidden="true" />
          <Link to="/policies/privacy">{t('footer.privacy')}</Link>
          <Link to="/policies/terms">{t('footer.terms')}</Link>
          <Link to="/policies/aftersales">{t('footer.servicePolicy')}</Link>
        </div>
        <p className="footer-bottom__copy">
          {t('footer.copyright')}
          <span aria-hidden="true"> · </span>
          {t('footer.icp')}
        </p>
      </div>

      <p className="footer-demo container">{t('footer.demoNote')}</p>
    </footer>
  );
}
