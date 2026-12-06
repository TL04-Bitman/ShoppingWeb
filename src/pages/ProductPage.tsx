import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categoryName } from '@/data/categories';
import { getProduct, getRelatedProducts } from '@/data/products';
import { useCart } from '@/contexts/CartContext';
import { useI18n } from '@/contexts/I18nContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle, usePrefersReducedMotion } from '@/hooks/ui';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Rating } from '@/components/ui/Rating';
import { ProductVisual } from '@/components/product/ProductVisual';
import { ProductSection } from '@/components/product/ProductSection';
import { NotFoundPage } from '@/pages/NotFoundPage';

type TabKey = 'detail' | 'specs' | 'reviews';

export function ProductPage() {
  const { id } = useParams();
  const product = getProduct(id);
  const navigate = useNavigate();
  const { t, tx, lang, formatPrice, formatDate } = useI18n();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const reducedMotion = usePrefersReducedMotion();

  usePageTitle(product ? tx(product.name) : t('meta.notfound'));

  const [optionIds, setOptionIds] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>('detail');
  const [reviewFilter, setReviewFilter] = useState<'all' | number>('all');
  const [reviewLimit, setReviewLimit] = useState(3);
  const [optionError, setOptionError] = useState<string | null>(null);
  const optionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOptionIds({});
    setQuantity(1);
    setGalleryIndex(0);
    setZoomOpen(false);
    setTab('detail');
    setReviewFilter('all');
    setReviewLimit(3);
    setOptionError(null);
  }, [id]);

  useEffect(() => {
    setReviewLimit(3);
  }, [reviewFilter]);

  if (!product) {
    return <NotFoundPage />;
  }

  const category = categoryName(product.category);
  const related = getRelatedProducts(product);
  const reviews = product.reviews;
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));
  const filterableStars = [5, 4, 3];
  const filteredReviews =
    reviewFilter === 'all' ? reviews : reviews.filter((review) => review.rating === reviewFilter);
  const visibleReviews = filteredReviews.slice(0, reviewLimit);
  const galleryLabels = [0, 1, 2, 3];

  const handleAdd = (buyNow = false) => {
    const missing = product.variants.find((group) => !optionIds[group.id]);
    if (missing) {
      const message = t('product.chooseRequired', { label: tx(missing.label) });
      setOptionError(message);
      showToast(message, 'error');
      optionsRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      return;
    }
    setOptionError(null);
    const selected = product.variants.map((group) => optionIds[group.id]);
    addItem(product, selected, quantity);
    if (buyNow) {
      navigate('/checkout');
    } else {
      showToast(t('product.added'), 'success');
    }
  };

  return (
    <div className="container page page--detail">
      <Breadcrumbs
        items={[
          { label: tx(category), to: `/category/${product.category}` },
          { label: tx(product.name) },
        ]}
      />

      <div className="pdp-top">
        <div className="pdp-gallery">
          <div className="pdp-gallery__main">
            <ProductVisual
              category={product.category}
              palette={product.palette}
              name={tx(product.name)}
              variant={galleryIndex as 0 | 1 | 2 | 3}
              className="pdp-gallery__visual"
            />
            <button
              type="button"
              className="pdp-gallery__zoom"
              onClick={() => setZoomOpen(true)}
              aria-label={t('detail.galleryZoom')}
            >
              <Icon name="zoom" size={18} />
            </button>
            {product.badge ? (
              <span className={`badge badge--${product.badge} pdp-gallery__badge`}>
                {t(`badge.${product.badge}`)}
              </span>
            ) : null}
          </div>
          <div className="pdp-gallery__thumbs" role="group" aria-label={t('detail.galleryZoom')}>
            {galleryLabels.map((variantIndex) => (
              <button
                key={variantIndex}
                type="button"
                className={galleryIndex === variantIndex ? 'is-active' : undefined}
                aria-pressed={galleryIndex === variantIndex}
                aria-label={t('detail.galleryView', { index: variantIndex + 1 })}
                onClick={() => setGalleryIndex(variantIndex)}
              >
                <ProductVisual
                  category={product.category}
                  palette={product.palette}
                  name={tx(product.name)}
                  variant={variantIndex as 0 | 1 | 2 | 3}
                  className="pdp-gallery__thumb"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="pdp-info">
          <div className="pdp-meta">
            <span className="pdp-meta__category">{tx(category)}</span>
            <span className="pdp-meta__sku">SKU {product.id.toUpperCase()}</span>
          </div>
          <h1 className="pdp-title">{tx(product.name)}</h1>
          <p className="pdp-desc">{tx(product.description)}</p>

          <div className="pdp-rating">
            <Rating rating={product.rating} count={product.reviewCount} />
            <span aria-hidden="true">·</span>
            <span>
              {t('product.sales', {
                count: product.sales.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US'),
              })}
            </span>
          </div>

          <div className="pdp-price">
            <div className="pdp-price__row">
              <span className="price price--large">{formatPrice(product.price)}</span>
              {product.originalPrice ? (
                <s className="pdp-price__original">
                  <span className="sr-only">{t('product.referencePrice')} </span>
                  {formatPrice(product.originalPrice)}
                </s>
              ) : null}
            </div>
            <p className="pdp-price__note">{t('detail.priceNote')}</p>
          </div>

          <ul className="pdp-highlights">
            {product.highlights.map((highlight) => (
              <li key={highlight.en}>
                <Icon name="check" size={14} />
                {tx(highlight)}
              </li>
            ))}
          </ul>

          <div className="pdp-variants" ref={optionsRef}>
            {product.variants.map((group) => {
              const selected = group.options.find((option) => option.id === optionIds[group.id]);
              return (
                <div className="pdp-variant" key={group.id}>
                  <div className="pdp-variant__label">
                    <span>{tx(group.label)}</span>
                    {selected ? <strong>{tx(selected.label)}</strong> : null}
                  </div>
                  <div className="pdp-variant__options">
                    {group.options.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={optionIds[group.id] === option.id ? 'is-active' : undefined}
                        aria-pressed={optionIds[group.id] === option.id}
                        onClick={() => {
                          setOptionIds((current) => ({ ...current, [group.id]: option.id }));
                          setOptionError(null);
                        }}
                      >
                        {tx(option.label)}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {optionError ? (
              <p className="form-error" role="alert">
                {optionError}
              </p>
            ) : null}
          </div>

          <div className="pdp-quantity">
            <span className="pdp-quantity__label">{t('detail.quantity')}</span>
            <QuantityStepper value={quantity} max={product.stock} onChange={setQuantity} />
            <span className="pdp-quantity__stock">
              {t('product.stockLeft', { count: product.stock })}
            </span>
          </div>

          <div className="pdp-actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => handleAdd(false)}
              disabled={product.stock <= 0}
            >
              <Icon name="cart" size={18} />
              {t('detail.addToCart')}
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--lg"
              onClick={() => handleAdd(true)}
              disabled={product.stock <= 0}
            >
              <Icon name="credit-card" size={18} />
              {t('detail.buyNow')}
            </button>
          </div>

          <ul className="pdp-services">
            <li>
              <Icon name="shield" size={17} />
              {t('detail.authentic')}
            </li>
            <li>
              <Icon name="truck" size={17} />
              {t('detail.deliveryInfo')}
            </li>
            <li>
              <Icon name="refresh" size={17} />
              {t('detail.returnsInfo')}
            </li>
            <li>
              <Icon name="headset" size={17} />
              {t('detail.supportInfo')}
            </li>
          </ul>
        </div>
      </div>

      <section className="pdp-tabs">
        <div className="pdp-tabs__nav" role="tablist" aria-label={t('detail.descriptionTab')}>
          <button
            type="button"
            role="tab"
            id="pdp-tab-detail"
            aria-controls="pdp-panel-detail"
            aria-selected={tab === 'detail'}
            className={tab === 'detail' ? 'is-active' : undefined}
            onClick={() => setTab('detail')}
          >
            {t('detail.descriptionTab')}
          </button>
          <button
            type="button"
            role="tab"
            id="pdp-tab-specs"
            aria-controls="pdp-panel-specs"
            aria-selected={tab === 'specs'}
            className={tab === 'specs' ? 'is-active' : undefined}
            onClick={() => setTab('specs')}
          >
            {t('detail.specsTab')}
          </button>
          <button
            type="button"
            role="tab"
            id="pdp-tab-reviews"
            aria-controls="pdp-panel-reviews"
            aria-selected={tab === 'reviews'}
            className={tab === 'reviews' ? 'is-active' : undefined}
            onClick={() => setTab('reviews')}
          >
            {t('detail.reviewsTab')}
            <span className="pdp-tabs__count">{product.reviewCount}</span>
          </button>
        </div>

        {tab === 'detail' ? (
          <div
            className="pdp-panel"
            id="pdp-panel-detail"
            role="tabpanel"
            aria-labelledby="pdp-tab-detail"
          >
            <div className="pdp-detail">
              <div className="pdp-detail__copy">
                <h2>{t('detail.descriptionTitle')}</h2>
                {product.details.map((paragraph, index) => (
                  <p key={index}>{tx(paragraph)}</p>
                ))}
                <p className="pdp-detail__note">
                  <Icon name="info" size={16} />
                  {t('detail.priceNote')}
                </p>
              </div>
              <div className="pdp-detail__cards">
                {product.highlights.map((highlight, index) => (
                  <div className="pdp-feature" key={highlight.en}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <strong>{tx(highlight)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === 'specs' ? (
          <div
            className="pdp-panel"
            id="pdp-panel-specs"
            role="tabpanel"
            aria-labelledby="pdp-tab-specs"
          >
            <h2>{t('detail.specsTitle')}</h2>
            <table className="spec-table">
              <tbody>
                {product.specs.map((row) => (
                  <tr key={row.label.en}>
                    <th scope="row">{tx(row.label)}</th>
                    <td>{tx(row.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === 'reviews' ? (
          <div
            className="pdp-panel"
            id="pdp-panel-reviews"
            role="tabpanel"
            aria-labelledby="pdp-tab-reviews"
          >
            <div className="reviews">
              <div className="reviews__summary">
                <div className="reviews__score">
                  <strong>{product.rating.toFixed(1)}</strong>
                  <Rating rating={product.rating} showValue={false} />
                  <span>{t('detail.reviewSummary', { rating: product.rating.toFixed(1), count: reviews.length })}</span>
                </div>
                <div className="reviews__bars">
                  {ratingCounts.map(({ star, count }) => (
                    <div className="review-bar" key={star}>
                      <span>{star} ★</span>
                      <div className="review-bar__track">
                        <span
                          style={{
                            width: reviews.length > 0 ? `${(count / reviews.length) * 100}%` : '0%',
                          }}
                        />
                      </div>
                      <span>{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="reviews__filters">
                <button
                  type="button"
                  className={reviewFilter === 'all' ? 'is-active' : undefined}
                  aria-pressed={reviewFilter === 'all'}
                  onClick={() => setReviewFilter('all')}
                >
                  {t('detail.reviewFilterAll')} ({reviews.length})
                </button>
                {filterableStars.map((star) => {
                  const count = ratingCounts.find((item) => item.star === star)?.count ?? 0;
                  return (
                    <button
                      key={star}
                      type="button"
                      className={reviewFilter === star ? 'is-active' : undefined}
                      aria-pressed={reviewFilter === star}
                      onClick={() => setReviewFilter(star)}
                    >
                      {t('detail.reviewStars', { stars: star })} ({count})
                    </button>
                  );
                })}
              </div>

              {visibleReviews.length === 0 ? (
                <p className="reviews__empty">{t('detail.reviewEmpty')}</p>
              ) : (
                <ul className="review-list">
                  {visibleReviews.map((review) => (
                    <li className="review" key={review.id}>
                      <div className="review__head">
                        <span className="review__avatar" aria-hidden="true">
                          {tx(review.user).charAt(0)}
                        </span>
                        <div className="review__person">
                          <strong>{tx(review.user)}</strong>
                          <span>{formatDate(review.date)}</span>
                        </div>
                        <Rating rating={review.rating} showValue={false} />
                      </div>
                      <p className="review__variant">
                        {t('cart.variant')}: {tx(review.variant)}
                      </p>
                      <p className="review__content">{tx(review.content)}</p>
                    </li>
                  ))}
                </ul>
              )}

              {visibleReviews.length < filteredReviews.length ? (
                <div className="reviews__more">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setReviewLimit((limit) => limit + 3)}
                  >
                    {t('detail.reviewMore')}
                  </button>
                </div>
              ) : (
                <p className="reviews__end">{t('detail.reviewEnd')}</p>
              )}
            </div>
          </div>
        ) : null}
      </section>

      {related.length > 0 ? (
        <ProductSection
          title={t('detail.related')}
          subtitle={t('detail.relatedDesc')}
          linkTo={`/category/${product.category}`}
          linkLabel={t('common.viewAll')}
          products={related}
        />
      ) : null}

      <Modal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={tx(product.name)}
        size="lg"
        footer={
          <button type="button" className="btn btn--ghost" onClick={() => setZoomOpen(false)}>
            {t('detail.galleryClose')}
          </button>
        }
      >
        <ProductVisual
          category={product.category}
          palette={product.palette}
          name={tx(product.name)}
          className="pdp-lightbox__visual"
        />
      </Modal>
    </div>
  );
}

