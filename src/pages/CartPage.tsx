import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProduct } from '@/data/products';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useI18n } from '@/contexts/I18nContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle } from '@/hooks/ui';
import { optionLabels } from '@/utils/cart';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ConfirmDialog } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { ProductVisual } from '@/components/product/ProductVisual';

type ConfirmType = 'delete' | 'clear' | null;

export function CartPage() {
  const { t, tx, formatPrice } = useI18n();
  const { user } = useAuth();
  const {
    items,
    count,
    selectedCount,
    selectedGoodsTotal,
    selectedItems,
    updateQuantity,
    toggleSelect,
    toggleAll,
    removeItem,
    removeSelected,
    clear,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<ConfirmType>(null);

  usePageTitle(t('meta.cart'));

  const rows = items.flatMap((line) => {
    const product = getProduct(line.productId);
    return product ? [{ line, product }] : [];
  });
  const allSelected = rows.length > 0 && rows.every((row) => row.line.selected);

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      showToast(t('cart.selectFirst'), 'error');
      return;
    }
    if (!user) {
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const handleConfirm = () => {
    if (confirm === 'clear') {
      clear();
      showToast(t('cart.cleared'));
    } else if (confirm === 'delete') {
      removeSelected();
      showToast(t('cart.removed'));
    }
    setConfirm(null);
  };

  return (
    <div className="container page page--cart">
      <Breadcrumbs items={[{ label: t('cart.title') }]} />

      <header className="page-head">
        <div>
          <p className="eyebrow">{t('nav.cart')}</p>
          <h1>{t('cart.title')}</h1>
        </div>
        <span className="page-head__meta">{t('cart.count', { count })}</span>
      </header>

      {!user ? (
        <div className="notice-banner">
          <Icon name="info" size={18} />
          <span>{t('cart.guestTip')}</span>
          <Link to="/login">{t('common.login')}</Link>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState icon="cart" title={t('cart.emptyTitle')} description={t('cart.emptyDesc')}>
          <Link className="btn btn--primary" to="/search">
            {t('cart.emptyCta')}
          </Link>
        </EmptyState>
      ) : (
        <div className="cart-layout">
          <section className="cart-main card" aria-label={t('cart.title')}>
            <div className="cart-toolbar">
              <label className="check">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => toggleAll(!allSelected)}
                />
                <span>{t('cart.selectAll')}</span>
              </label>
              <div className="cart-toolbar__actions">
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setConfirm('delete')}
                  disabled={selectedCount === 0}
                >
                  {t('cart.deleteSelected')}
                </button>
                <button type="button" className="link-button" onClick={() => setConfirm('clear')}>
                  {t('cart.clear')}
                </button>
              </div>
            </div>

            <ul className="cart-list">
              {rows.map(({ line, product }) => {
                const labels = optionLabels(product, line.optionIds);
                return (
                  <li className={`cart-item${line.selected ? '' : ' is-muted'}`} key={line.key}>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={line.selected}
                        onChange={() => toggleSelect(line.key)}
                        aria-label={`${t('common.selected')} ${tx(product.name)}`}
                      />
                    </label>
                    <Link className="cart-item__media" to={`/product/${product.id}`}>
                      <ProductVisual
                        category={product.category}
                        palette={product.palette}
                        name={tx(product.name)}
                        className="cart-item__visual"
                      />
                    </Link>
                    <div className="cart-item__info">
                      <Link className="cart-item__name" to={`/product/${product.id}`}>
                        {tx(product.name)}
                      </Link>
                      <p className="cart-item__variant">
                        {t('cart.variant')}: {labels.map((label) => tx(label)).join(' / ')}
                      </p>
                      <p className="cart-item__spec">{tx(product.spec)}</p>
                    </div>
                    <span className="cart-item__unit price">{formatPrice(product.price)}</span>
                    <QuantityStepper
                      value={line.quantity}
                      max={product.stock}
                      size="sm"
                      onChange={(value) => updateQuantity(line.key, value)}
                    />
                    <span className="cart-item__subtotal price">
                      {formatPrice(product.price * line.quantity)}
                    </span>
                    <button
                      type="button"
                      className="icon-button cart-item__remove"
                      onClick={() => removeItem(line.key)}
                      aria-label={`${t('common.remove')} ${tx(product.name)}`}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className="cart-summary card" aria-label={t('cart.summary')}>
            <h2 className="cart-summary__title">{t('cart.summary')}</h2>
            <dl className="cart-summary__rows">
              <div>
                <dt>{t('cart.goodsTotal')}</dt>
                <dd>{formatPrice(selectedGoodsTotal)}</dd>
              </div>
              <div>
                <dt>{t('cart.shipping')}</dt>
                <dd className="cart-summary__hint">{t('cart.shippingCalc')}</dd>
              </div>
            </dl>
            <p className="cart-summary__note">
              {t('cart.shippingNote', { amount: formatPrice(99) })}
            </p>
            <div className="cart-summary__total">
              <span>{t('cart.total')}</span>
              <strong className="price">{formatPrice(selectedGoodsTotal)}</strong>
            </div>
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={handleCheckout}>
              {t('cart.checkout')}
            </button>
            <p className="cart-summary__selected">
              {t('cart.selectedCount', { count: selectedCount })}
            </p>
            <Link className="cart-summary__continue" to="/search">
              {t('cart.continue')}
            </Link>
          </aside>
        </div>
      )}

      {rows.length > 0 ? (
        <div className="cart-mobile-bar">
          <div>
            <span>{t('cart.selectedCount', { count: selectedCount })}</span>
            <strong className="price">{formatPrice(selectedGoodsTotal)}</strong>
          </div>
          <button type="button" className="btn btn--primary" onClick={handleCheckout}>
            {t('cart.checkout')}
          </button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        onConfirm={handleConfirm}
        danger
        title={confirm === 'clear' ? t('cart.clearTitle') : t('cart.deleteTitle')}
        description={
          confirm === 'clear'
            ? t('cart.clearDesc')
            : t('cart.deleteDesc', { count: selectedCount })
        }
        confirmLabel={t('common.confirm')}
      />
    </div>
  );
}
