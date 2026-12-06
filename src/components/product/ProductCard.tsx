import { Link } from 'react-router-dom';
import type { Product } from '@/types';
import { useCart } from '@/contexts/CartContext';
import { useI18n } from '@/contexts/I18nContext';
import { useToast } from '@/contexts/ToastContext';
import { defaultOptionIds, describeOptions } from '@/utils/cart';
import { Icon } from '@/components/ui/Icon';
import { ProductVisual } from '@/components/product/ProductVisual';
import { Rating } from '@/components/ui/Rating';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { t, tx, lang, formatPrice, formatCount } = useI18n();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (outOfStock) {
      return;
    }
    const optionIds = defaultOptionIds(product);
    addItem(product, optionIds, 1);
    showToast(
      t('product.addedDefault', { spec: describeOptions(product, optionIds, lang) }),
      'success',
    );
  };

  return (
    <article className="product-card">
      <Link
        className="product-card__media"
        to={`/product/${product.id}`}
        aria-label={tx(product.name)}
      >
        <ProductVisual
          category={product.category}
          palette={product.palette}
          name={tx(product.name)}
          className="product-card__visual"
        />
        {product.badge ? (
          <span className={`badge badge--${product.badge}`}>{t(`badge.${product.badge}`)}</span>
        ) : null}
      </Link>
      <div className="product-card__body">
        <Link className="product-card__name" to={`/product/${product.id}`}>
          {tx(product.name)}
        </Link>
        <p className="product-card__spec">{tx(product.spec)}</p>
        <div className="product-card__meta">
          <Rating rating={product.rating} count={product.reviewCount} />
          <span className="product-card__sales">{t('product.sales', { count: formatCount(product.sales) })}</span>
        </div>
        <div className="product-card__footer">
          <div className="product-card__price">
            <span className="price">{formatPrice(product.price)}</span>
            {product.originalPrice ? (
              <s className="price price--original">
                <span className="sr-only">{t('product.referencePrice')} </span>
                {formatPrice(product.originalPrice)}
              </s>
            ) : null}
          </div>
          <button
            type="button"
            className="product-card__add"
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`${t('common.addToCart')} · ${tx(product.name)}`}
          >
            <Icon name="cart" size={16} />
            <span>{outOfStock ? t('common.outOfStock') : t('product.quickAdd')}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
