import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { useOrders } from '@/contexts/OrderContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle } from '@/hooks/ui';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { ProductVisual } from '@/components/product/ProductVisual';

export function OrderSuccessPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const { orders, payOrder } = useOrders();
  const { t, tx, formatPrice, formatDate } = useI18n();
  const { showToast } = useToast();
  usePageTitle(t('meta.success'));

  const candidate = orderId
    ? orders.find((item) => item.id === orderId)
    : orders.find((item) => item.account === user?.account);
  const order = candidate && (!user || candidate.account === user.account) ? candidate : undefined;

  const handleCopy = async () => {
    if (!order) {
      return;
    }
    try {
      await navigator.clipboard.writeText(order.id);
      showToast(t('success.copied'), 'success');
    } catch {
      showToast(order.id);
    }
  };

  const handlePay = () => {
    if (!order) {
      return;
    }
    payOrder(order.id);
    showToast(t('success.paid'), 'success');
  };

  return (
    <div className="container page page--success">
      <Breadcrumbs
        items={[
          { label: t('orders.title'), to: '/account/orders' },
          { label: t('success.title') },
        ]}
      />

      {!order ? (
        <EmptyState icon="alert" title={t('success.notFound')} description={t('success.notFoundDesc')}>
          <Link className="btn btn--primary" to="/search">
            {t('success.continue')}
          </Link>
          <Link className="btn btn--ghost" to="/account/orders">
            {t('success.viewOrders')}
          </Link>
        </EmptyState>
      ) : (
        <>
          <section className="success-hero card">
            <span className="success-hero__icon" aria-hidden="true">
              <Icon name="check" size={30} strokeWidth={2} />
            </span>
            <div className="success-hero__content">
              <p className="eyebrow">{t('meta.success')}</p>
              <h1>{t('success.title')}</h1>
              <p>{t('success.desc')}</p>
            </div>
            <span className={`status-badge status-badge--${order.status}`}>
              {t(`status.${order.status}`)}
            </span>
          </section>

          <div className="success-layout">
            <section className="card success-card">
              <dl className="success-meta">
                <div>
                  <dt>{t('success.orderNo')}</dt>
                  <dd>
                    {order.id}
                    <button
                      type="button"
                      className="icon-button"
                      onClick={handleCopy}
                      aria-label={t('common.copy')}
                    >
                      <Icon name="copy" size={14} />
                    </button>
                  </dd>
                </div>
                <div>
                  <dt>{t('orders.placedAt')}</dt>
                  <dd>{formatDate(order.createdAt, true)}</dd>
                </div>
                <div>
                  <dt>{t('success.status')}</dt>
                  <dd>{t(`status.${order.status}`)}</dd>
                </div>
                <div>
                  <dt>{t('success.amount')}</dt>
                  <dd className="price">{formatPrice(order.total)}</dd>
                </div>
              </dl>

              <h2 className="success-card__title">{t('success.items')}</h2>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.optionLabels.map((label) => label.en).join('-')}`}>
                    <Link to={`/product/${item.productId}`} className="order-items__media">
                      <ProductVisual
                        category={item.category}
                        palette={item.palette}
                        name={tx(item.name)}
                        className="order-items__visual"
                      />
                    </Link>
                    <div className="order-items__info">
                      <Link to={`/product/${item.productId}`}>{tx(item.name)}</Link>
                      <span>{item.optionLabels.map((label) => tx(label)).join(' / ')}</span>
                      <span>{tx(item.spec)}</span>
                    </div>
                    <span className="order-items__qty">×{item.quantity}</span>
                    <span className="price">{formatPrice(item.unitPrice * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <dl className="success-amounts">
                <div>
                  <dt>{t('checkout.goodsTotal')}</dt>
                  <dd>{formatPrice(order.goodsTotal)}</dd>
                </div>
                <div>
                  <dt>{t('checkout.shipping')}</dt>
                  <dd>
                    {order.shippingFee === 0 ? t('shipping.free') : formatPrice(order.shippingFee)}
                  </dd>
                </div>
                <div className="success-amounts__total">
                  <dt>{t('checkout.total')}</dt>
                  <dd className="price">{formatPrice(order.total)}</dd>
                </div>
              </dl>

              {order.status === 'pending_payment' ? (
                <p className="notice-banner notice-banner--compact">
                  <Icon name="info" size={16} />
                  {t('success.pendingNote')}
                </p>
              ) : null}
            </section>

            <aside className="card success-address">
              <h2 className="success-card__title">{t('success.address')}</h2>
              <address className="address-block">
                <strong>
                  {order.address.name}
                  <span>{order.address.phone}</span>
                </strong>
                <span>
                  {order.address.province} {order.address.city} {order.address.district}{' '}
                  {order.address.detail}
                </span>
                {order.address.postalCode ? <span>{order.address.postalCode}</span> : null}
              </address>

              <div className="success-actions">
                {order.status === 'pending_payment' ? (
                  <button type="button" className="btn btn--primary btn--block" onClick={handlePay}>
                    <Icon name="credit-card" size={16} />
                    {t('success.pay')}
                  </button>
                ) : null}
                <Link className="btn btn--ghost btn--block" to="/account/orders">
                  {t('success.viewOrders')}
                </Link>
                <Link className="btn btn--ghost btn--block" to="/search">
                  {t('success.continue')}
                </Link>
                <Link className="btn btn--ghost btn--block" to="/contact">
                  {t('success.contact')}
                </Link>
              </div>
              <p className="success-note">{t('success.note')}</p>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
