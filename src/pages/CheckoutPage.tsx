import { useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { Address, OrderItem } from '@/types';
import { getProduct } from '@/data/products';
import { regions } from '@/data/regions';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useI18n } from '@/contexts/I18nContext';
import { useOrders } from '@/contexts/OrderContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle } from '@/hooks/ui';
import { optionLabels } from '@/utils/cart';
import { calcShipping, type DeliveryMethod } from '@/utils/shipping';
import { createId } from '@/utils/storage';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import { ProductVisual } from '@/components/product/ProductVisual';

interface FormErrors {
  name?: string;
  phone?: string;
  region?: string;
  detail?: string;
  postal?: string;
  agree?: string;
}

export function CheckoutPage() {
  const { t, tx, formatPrice } = useI18n();
  const { user, addAddress } = useAuth();
  const { selectedItems, selectedGoodsTotal, removeSelected } = useCart();
  const { createOrder } = useOrders();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const initialAddress = user?.addresses.find((address) => address.isDefault) ?? user?.addresses[0];
  const [savedId, setSavedId] = useState(initialAddress?.id ?? '');
  const [name, setName] = useState(initialAddress?.name ?? '');
  const [phone, setPhone] = useState(initialAddress?.phone ?? '');
  const [province, setProvince] = useState(initialAddress?.province ?? '');
  const [city, setCity] = useState(initialAddress?.city ?? '');
  const [district, setDistrict] = useState(initialAddress?.district ?? '');
  const [detail, setDetail] = useState(initialAddress?.detail ?? '');
  const [postal, setPostal] = useState(initialAddress?.postalCode ?? '');
  const [setDefault, setSetDefault] = useState(initialAddress?.isDefault ?? true);
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard');
  const [payment, setPayment] = useState<'online' | 'cod'>('online');
  const [note, setNote] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  usePageTitle(t('meta.checkout'));

  const provinceOptions = regions;
  const cityOptions = useMemo(
    () => regions.find((item) => item.name.zh === province)?.cities ?? [],
    [province],
  );
  const districtOptions = useMemo(
    () => cityOptions.find((item) => item.name.zh === city)?.districts ?? [],
    [cityOptions, city],
  );

  const itemRows = selectedItems.flatMap((line) => {
    const product = getProduct(line.productId);
    return product ? [{ line, product }] : [];
  });

  const shippingFee = calcShipping(delivery, selectedGoodsTotal);
  const total = Math.round((selectedGoodsTotal + shippingFee) * 100) / 100;

  const applyAddress = (address: Address) => {
    setSavedId(address.id);
    setName(address.name);
    setPhone(address.phone);
    setProvince(address.province);
    setCity(address.city);
    setDistrict(address.district);
    setDetail(address.detail);
    setPostal(address.postalCode ?? '');
    setSetDefault(Boolean(address.isDefault));
    setErrors({});
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) {
      next.name = t('checkout.required', { field: t('checkout.name') });
    }
    if (!/^1[3-9]\d{9}$/.test(phone.trim())) {
      next.phone = t('checkout.invalidPhone');
    }
    if (!province || !city || !district) {
      next.region = t('checkout.regionRequired');
    }
    if (!detail.trim()) {
      next.detail = t('checkout.required', { field: t('checkout.detail') });
    }
    if (postal.trim() && !/^\d{6}$/.test(postal.trim())) {
      next.postal = t('checkout.invalidPostal');
    }
    if (!agree) {
      next.agree = t('checkout.agreeRequired');
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting || !user) {
      return;
    }
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast(t('checkout.errors'), 'error');
      return;
    }

    const address: Address = {
      id: createId('addr-'),
      name: name.trim(),
      phone: phone.trim(),
      province,
      city,
      district,
      detail: detail.trim(),
      postalCode: postal.trim() || undefined,
      isDefault: setDefault,
    };

    const items: OrderItem[] = itemRows.map(({ line, product }) => ({
      productId: product.id,
      name: product.name,
      spec: product.spec,
      optionLabels: optionLabels(product, line.optionIds),
      unitPrice: product.price,
      quantity: line.quantity,
      category: product.category,
      palette: product.palette,
    }));

    if (items.length === 0) {
      navigate('/cart');
      return;
    }

    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    const order = createOrder({
      items,
      address,
      delivery,
      payment,
      note: note.trim() || undefined,
    });
    if (!order) {
      setSubmitting(false);
      return;
    }
    addAddress({
      name: address.name,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      detail: address.detail,
      postalCode: address.postalCode,
      isDefault: setDefault,
    });
    removeSelected();
    navigate(`/order/success/${order.id}`, { replace: true });
  };

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (selectedItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="container page page--checkout">
      <Breadcrumbs
        items={[{ label: t('cart.title'), to: '/cart' }, { label: t('checkout.title') }]}
      />

      <header className="page-head">
        <div>
          <p className="eyebrow">{t('checkout.title')}</p>
          <h1>{t('checkout.title')}</h1>
        </div>
        <span className="page-head__meta">{t('checkout.secure')}</span>
      </header>

      <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-main">
          <section className="form-card card" aria-labelledby="checkout-address-title">
            <div className="form-card__head">
              <h2 id="checkout-address-title">{t('checkout.address')}</h2>
              <span>01</span>
            </div>

            {user.addresses.length > 0 ? (
              <div className="saved-addresses">
                <p className="saved-addresses__label">{t('checkout.saved')}</p>
                <div className="saved-addresses__list">
                  {user.addresses.map((address) => (
                    <button
                      type="button"
                      key={address.id}
                      className={`saved-address${savedId === address.id ? ' is-active' : ''}`}
                      onClick={() => applyAddress(address)}
                    >
                      <span className="saved-address__top">
                        <strong>{address.name}</strong>
                        <span>{address.phone}</span>
                        {address.isDefault ? <em>{t('checkout.defaultTag')}</em> : null}
                      </span>
                      <span className="saved-address__line">
                        {address.province} {address.city} {address.district} {address.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="form-grid">
              <label className={`field${errors.name ? ' has-error' : ''}`}>
                <span className="field__label">{t('checkout.name')}</span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t('checkout.namePlaceholder')}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name ? <span className="field__error">{errors.name}</span> : null}
              </label>
              <label className={`field${errors.phone ? ' has-error' : ''}`}>
                <span className="field__label">{t('checkout.phone')}</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={t('checkout.phonePlaceholder')}
                  autoComplete="tel"
                  inputMode="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone ? <span className="field__error">{errors.phone}</span> : null}
              </label>
            </div>

            <div className="form-grid form-grid--3">
              <label className="field">
                <span className="field__label">{t('checkout.province')}</span>
                <select
                  value={province}
                  onChange={(event) => {
                    setProvince(event.target.value);
                    setCity('');
                    setDistrict('');
                  }}
                >
                  <option value="">{t('checkout.regionPlaceholder')}</option>
                  {provinceOptions.map((item) => (
                    <option key={item.name.zh} value={item.name.zh}>
                      {tx(item.name)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field__label">{t('checkout.city')}</span>
                <select
                  value={city}
                  onChange={(event) => {
                    setCity(event.target.value);
                    setDistrict('');
                  }}
                  disabled={cityOptions.length === 0}
                >
                  <option value="">{t('checkout.regionPlaceholder')}</option>
                  {cityOptions.map((item) => (
                    <option key={item.name.zh} value={item.name.zh}>
                      {tx(item.name)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field__label">{t('checkout.district')}</span>
                <select
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  disabled={districtOptions.length === 0}
                >
                  <option value="">{t('checkout.regionPlaceholder')}</option>
                  {districtOptions.map((item) => (
                    <option key={item.zh} value={item.zh}>
                      {tx(item)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {errors.region ? <p className="form-error">{errors.region}</p> : null}

            <label className={`field${errors.detail ? ' has-error' : ''}`}>
              <span className="field__label">{t('checkout.detail')}</span>
              <input
                type="text"
                value={detail}
                onChange={(event) => setDetail(event.target.value)}
                placeholder={t('checkout.detailPlaceholder')}
                autoComplete="street-address"
                aria-invalid={Boolean(errors.detail)}
              />
              {errors.detail ? <span className="field__error">{errors.detail}</span> : null}
            </label>

            <div className="form-grid">
              <label className={`field${errors.postal ? ' has-error' : ''}`}>
                <span className="field__label">{t('checkout.postal')}</span>
                <input
                  type="text"
                  value={postal}
                  onChange={(event) => setPostal(event.target.value.replace(/[^\d]/g, ''))}
                  placeholder={t('checkout.postalPlaceholder')}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  aria-invalid={Boolean(errors.postal)}
                />
                {errors.postal ? <span className="field__error">{errors.postal}</span> : null}
              </label>
              <label className="check check--boxed">
                <input
                  type="checkbox"
                  checked={setDefault}
                  onChange={(event) => setSetDefault(event.target.checked)}
                />
                <span>{t('checkout.default')}</span>
              </label>
            </div>
          </section>

          <section className="form-card card" aria-labelledby="checkout-delivery-title">
            <div className="form-card__head">
              <h2 id="checkout-delivery-title">{t('checkout.delivery')}</h2>
              <span>02</span>
            </div>
            <div className="option-cards">
              {(
                [
                  {
                    value: 'standard',
                    labelKey: 'checkout.deliveryStandard',
                    descKey: 'checkout.deliveryStandardDesc',
                  },
                  {
                    value: 'express',
                    labelKey: 'checkout.deliveryExpress',
                    descKey: 'checkout.deliveryExpressDesc',
                  },
                ] as const
              ).map((option) => {
                const fee = calcShipping(option.value, selectedGoodsTotal);
                return (
                  <label
                    key={option.value}
                    className={`option-card${delivery === option.value ? ' is-active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={option.value}
                      checked={delivery === option.value}
                      onChange={() => setDelivery(option.value)}
                    />
                    <span className="option-card__icon" aria-hidden="true">
                      <Icon name="truck" size={20} />
                    </span>
                    <span className="option-card__body">
                      <strong>{t(option.labelKey)}</strong>
                      <small>{t(option.descKey)}</small>
                    </span>
                    <span className="option-card__price">
                      {fee === 0 ? t('shipping.free') : formatPrice(fee)}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="form-hint">
              {t(delivery === 'standard' ? 'shipping.standardHint' : 'shipping.expressHint')}
            </p>
          </section>

          <section className="form-card card" aria-labelledby="checkout-payment-title">
            <div className="form-card__head">
              <h2 id="checkout-payment-title">{t('checkout.payment')}</h2>
              <span>03</span>
            </div>
            <div className="option-cards">
              {(
                [
                  {
                    value: 'online',
                    icon: 'credit-card',
                    labelKey: 'checkout.payOnline',
                    descKey: 'checkout.payOnlineDesc',
                  },
                  {
                    value: 'cod',
                    icon: 'package',
                    labelKey: 'checkout.payCod',
                    descKey: 'checkout.payCodDesc',
                  },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`option-card${payment === option.value ? ' is-active' : ''}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={option.value}
                    checked={payment === option.value}
                    onChange={() => setPayment(option.value)}
                  />
                  <span className="option-card__icon" aria-hidden="true">
                    <Icon name={option.icon} size={20} />
                  </span>
                  <span className="option-card__body">
                    <strong>{t(option.labelKey)}</strong>
                    <small>{t(option.descKey)}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="form-card card" aria-labelledby="checkout-note-title">
            <div className="form-card__head">
              <h2 id="checkout-note-title">{t('checkout.note')}</h2>
              <span>04</span>
            </div>
            <label className="field">
              <span className="field__label sr-only">{t('checkout.note')}</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={t('checkout.notePlaceholder')}
                rows={3}
                maxLength={200}
              />
            </label>
          </section>
        </div>

        <aside className="checkout-summary card" aria-label={t('checkout.summaryTitle')}>
          <h2 className="checkout-summary__title">{t('checkout.summaryTitle')}</h2>
          <ul className="checkout-items">
            {itemRows.map(({ line, product }) => (
              <li key={line.key}>
                <ProductVisual
                  category={product.category}
                  palette={product.palette}
                  name={tx(product.name)}
                  className="checkout-items__visual"
                />
                <div className="checkout-items__info">
                  <strong>{tx(product.name)}</strong>
                  <span>{optionLabels(product, line.optionIds).map((label) => tx(label)).join(' / ')}</span>
                  <span>×{line.quantity}</span>
                </div>
                <span className="price">{formatPrice(product.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <Link className="checkout-summary__edit" to="/cart">
            <Icon name="chevron-left" size={14} />
            {t('checkout.editCart')}
          </Link>

          <dl className="checkout-amounts">
            <div>
              <dt>{t('checkout.goodsTotal')}</dt>
              <dd>{formatPrice(selectedGoodsTotal)}</dd>
            </div>
            <div>
              <dt>{t('checkout.shipping')}</dt>
              <dd>{shippingFee === 0 ? t('shipping.free') : formatPrice(shippingFee)}</dd>
            </div>
            <div>
              <dt>{t('checkout.discount')}</dt>
              <dd>—</dd>
            </div>
          </dl>

          <div className="checkout-summary__total">
            <span>{t('checkout.total')}</span>
            <strong className="price">{formatPrice(total)}</strong>
          </div>

          <label className={`checkout-agree${errors.agree ? ' has-error' : ''}`}>
            <input
              type="checkbox"
              checked={agree}
              onChange={(event) => setAgree(event.target.checked)}
            />
            <span>
              {t('checkout.agree')}{' '}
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

          <button
            type="submit"
            className="btn btn--primary btn--lg btn--block"
            disabled={submitting}
          >
            {submitting ? t('checkout.submitting') : t('checkout.submit')}
          </button>
          <p className="checkout-summary__secure">
            <Icon name="lock" size={14} />
            {t('checkout.secure')}
          </p>
        </aside>
      </form>
    </div>
  );
}
