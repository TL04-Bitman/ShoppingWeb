import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import type { OrderStatus } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { useOrders } from '@/contexts/OrderContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle } from '@/hooks/ui';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductVisual } from '@/components/product/ProductVisual';

type OrderTab = 'all' | OrderStatus;
type DialogType = 'cancel' | 'pay' | 'ship' | 'receive';

interface DialogState {
  type: DialogType;
  orderId: string;
}

export function OrdersPage() {
  const { user } = useAuth();
  const { orders, cancelOrder, payOrder, shipOrder, confirmReceipt } = useOrders();
  const { t, tx, formatPrice, formatDate } = useI18n();
  const { showToast } = useToast();
  const location = useLocation();
  const [tab, setTab] = useState<OrderTab>('all');
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  usePageTitle(t('meta.orders'));

  if (!user) {
    return (
      <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
    );
  }

  const myOrders = orders
    .filter((order) => order.account === user.account)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const tabs: { value: OrderTab; labelKey: string }[] = [
    { value: 'all', labelKey: 'orders.tab.all' },
    { value: 'pending_payment', labelKey: 'orders.tab.pending_payment' },
    { value: 'pending_shipment', labelKey: 'orders.tab.pending_shipment' },
    { value: 'pending_receipt', labelKey: 'orders.tab.pending_receipt' },
    { value: 'completed', labelKey: 'orders.tab.completed' },
  ];

  const filtered =
    tab === 'all' ? myOrders : myOrders.filter((order) => order.status === tab);
  const detailOrder = detailId
    ? myOrders.find((order) => order.id === detailId)
    : undefined;

  const dialogContent: Record<
    DialogType,
    { title: string; description: string; confirm: string; danger?: boolean }
  > = {
    cancel: {
      title: t('orders.cancelTitle'),
      description: t('orders.cancelDesc'),
      confirm: t('orders.cancel'),
      danger: true,
    },
    pay: {
      title: t('orders.payTitle'),
      description: t('orders.payDesc'),
      confirm: t('orders.pay'),
    },
    ship: {
      title: t('orders.shipTitle'),
      description: t('orders.shipDesc'),
      confirm: t('orders.ship'),
    },
    receive: {
      title: t('orders.confirmTitle'),
      description: t('orders.confirmDesc'),
      confirm: t('orders.confirmReceipt'),
    },
  };

  const handleConfirm = () => {
    if (!dialog) {
      return;
    }
    switch (dialog.type) {
      case 'cancel':
        cancelOrder(dialog.orderId);
        showToast(t('orders.cancelledToast'));
        break;
      case 'pay':
        payOrder(dialog.orderId);
        showToast(t('orders.paidToast'), 'success');
        break;
      case 'ship':
        shipOrder(dialog.orderId);
        showToast(t('orders.shippedToast'));
        break;
      case 'receive':
        confirmReceipt(dialog.orderId);
        showToast(t('orders.receivedToast'), 'success');
        break;
      default:
        break;
    }
    setDialog(null);
  };

  return (
    <div className="container page page--orders">
      <Breadcrumbs items={[{ label: t('orders.title') }]} />

      <header className="page-head">
        <div>
          <p className="eyebrow">{t('nav.myOrders')}</p>
          <h1>{t('orders.title')}</h1>
        </div>
        <span className="page-head__meta">{t('orders.count', { count: myOrders.length })}</span>
      </header>

      <div className="orders-tabs" role="group" aria-label={t('orders.title')}>
        {tabs.map((item) => {
          const count =
            item.value === 'all'
              ? myOrders.length
              : myOrders.filter((order) => order.status === item.value).length;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={tab === item.value}
              className={tab === item.value ? 'is-active' : undefined}
              onClick={() => setTab(item.value)}
            >
              {t(item.labelKey)}
              <span className="orders-tabs__count">{count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="package" title={t('orders.empty')} description={t('orders.emptyDesc')}>
          <Link className="btn btn--primary" to="/search">
            {t('orders.goShopping')}
          </Link>
        </EmptyState>
      ) : (
        <div className="orders-list">
          {filtered.map((order) => (
            <article className="order-card card" key={order.id}>
              <header className="order-card__head">
                <div className="order-card__meta">
                  <span>
                    <strong>{t('orders.orderNo')}</strong> {order.id}
                  </span>
                  <span>
                    <strong>{t('orders.placedAt')}</strong> {formatDate(order.createdAt, true)}
                  </span>
                </div>
                <span className={`status-badge status-badge--${order.status}`}>
                  {t(`status.${order.status}`)}
                </span>
              </header>

              <ul className="order-card__items">
                {order.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.optionLabels
                      .map((label) => label.en)
                      .join('-')}`}
                  >
                    <Link to={`/product/${item.productId}`} className="order-card__media">
                      <ProductVisual
                        category={item.category}
                        palette={item.palette}
                        name={tx(item.name)}
                        className="order-card__visual"
                      />
                    </Link>
                    <div className="order-card__item-info">
                      <Link to={`/product/${item.productId}`}>{tx(item.name)}</Link>
                      <span>{item.optionLabels.map((label) => tx(label)).join(' / ')}</span>
                      <span>{tx(item.spec)}</span>
                    </div>
                    <span className="order-card__qty">×{item.quantity}</span>
                    <span className="price">{formatPrice(item.unitPrice * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <footer className="order-card__foot">
                <span className="order-card__total">
                  {t('orders.itemsCount', {
                    count: order.items.reduce((sum, item) => sum + item.quantity, 0),
                  })}
                  <span aria-hidden="true"> · </span>
                  {t('orders.total')}{' '}
                  <strong className="price">{formatPrice(order.total)}</strong>
                </span>
                <div className="order-card__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => setDetailId(order.id)}
                  >
                    {t('orders.viewDetail')}
                  </button>
                  {order.status === 'pending_payment' || order.status === 'pending_shipment' ? (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setDialog({ type: 'cancel', orderId: order.id })}
                    >
                      {t('orders.cancel')}
                    </button>
                  ) : null}
                  {order.status === 'pending_payment' ? (
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => setDialog({ type: 'pay', orderId: order.id })}
                    >
                      {t('orders.pay')}
                    </button>
                  ) : null}
                  {order.status === 'pending_shipment' ? (
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => setDialog({ type: 'ship', orderId: order.id })}
                      title={t('orders.demoAction')}
                    >
                      {t('orders.ship')}
                      <span className="demo-tag">{t('common.demo')}</span>
                    </button>
                  ) : null}
                  {order.status === 'pending_receipt' ? (
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => setDialog({ type: 'receive', orderId: order.id })}
                    >
                      {t('orders.confirmReceipt')}
                    </button>
                  ) : null}
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(detailOrder)}
        onClose={() => setDetailId(null)}
        title={t('orders.detailTitle')}
        size="lg"
        footer={
          <button type="button" className="btn btn--ghost" onClick={() => setDetailId(null)}>
            {t('common.close')}
          </button>
        }
      >
        {detailOrder ? (
          <div className="order-detail">
            <div className="order-detail__head">
              <span className={`status-badge status-badge--${detailOrder.status}`}>
                {t(`status.${detailOrder.status}`)}
              </span>
              <span>
                {t('orders.orderNo')}: {detailOrder.id}
              </span>
              <span>{formatDate(detailOrder.createdAt, true)}</span>
            </div>

            <h3 className="order-detail__title">{t('orders.items')}</h3>
            <ul className="order-items">
              {detailOrder.items.map((item) => (
                <li key={`${item.productId}-${item.optionLabels.map((label) => label.en).join('-')}`}>
                  <ProductVisual
                    category={item.category}
                    palette={item.palette}
                    name={tx(item.name)}
                    className="order-items__visual"
                  />
                  <div className="order-items__info">
                    <strong>{tx(item.name)}</strong>
                    <span>{item.optionLabels.map((label) => tx(label)).join(' / ')}</span>
                    <span>{tx(item.spec)}</span>
                  </div>
                  <span className="order-items__qty">×{item.quantity}</span>
                  <span className="price">{formatPrice(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="order-detail__grid">
              <div>
                <h3 className="order-detail__title">{t('orders.address')}</h3>
                <address className="address-block">
                  <strong>
                    {detailOrder.address.name}
                    <span>{detailOrder.address.phone}</span>
                  </strong>
                  <span>
                    {detailOrder.address.province} {detailOrder.address.city}{' '}
                    {detailOrder.address.district} {detailOrder.address.detail}
                  </span>
                  {detailOrder.address.postalCode ? (
                    <span>{detailOrder.address.postalCode}</span>
                  ) : null}
                </address>
              </div>
              <div>
                <h3 className="order-detail__title">{t('orders.amount')}</h3>
                <dl className="order-detail__amounts">
                  <div>
                    <dt>{t('checkout.goodsTotal')}</dt>
                    <dd>{formatPrice(detailOrder.goodsTotal)}</dd>
                  </div>
                  <div>
                    <dt>{t('checkout.shipping')}</dt>
                    <dd>
                      {detailOrder.shippingFee === 0
                        ? t('shipping.free')
                        : formatPrice(detailOrder.shippingFee)}
                    </dd>
                  </div>
                  <div className="order-detail__total">
                    <dt>{t('checkout.total')}</dt>
                    <dd className="price">{formatPrice(detailOrder.total)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="order-detail__extra">
              <span>
                {t('orders.deliveryMethod')}:{' '}
                {t(
                  detailOrder.delivery === 'express'
                    ? 'checkout.deliveryExpress'
                    : 'checkout.deliveryStandard',
                )}
              </span>
              <span>
                {t('orders.paymentMethod')}:{' '}
                {t(
                  detailOrder.payment === 'online' ? 'checkout.payOnline' : 'checkout.payCod',
                )}
              </span>
              <span>
                {t('orders.note')}: {detailOrder.note || t('orders.noNote')}
              </span>
            </div>

            <h3 className="order-detail__title">{t('orders.timeline')}</h3>
            <ol className="timeline">
              {detailOrder.timeline.map((entry, index) => (
                <li key={`${entry.key}-${index}`}>
                  <div>
                    <strong>{t(`timeline.${entry.key}`)}</strong>
                    <span>{formatDate(entry.at, true)}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(dialog)}
        onClose={() => setDialog(null)}
        onConfirm={handleConfirm}
        danger={dialog ? dialogContent[dialog.type].danger : false}
        title={dialog ? dialogContent[dialog.type].title : ''}
        description={dialog ? dialogContent[dialog.type].description : undefined}
        confirmLabel={dialog ? dialogContent[dialog.type].confirm : undefined}
      />
    </div>
  );
}
