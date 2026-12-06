import { useI18n } from '@/contexts/I18nContext';

interface RatingProps {
  rating: number;
  count?: number;
  showValue?: boolean;
  className?: string;
}

export function Rating({ rating, count, showValue = true, className }: RatingProps) {
  const { t, formatNumber } = useI18n();
  const label = t('product.rating', { rating: rating.toFixed(1) });
  const width = `${Math.max(0, Math.min(100, (rating / 5) * 100))}%`;
  return (
    <span className={`rating${className ? ` ${className}` : ''}`} aria-label={label}>
      <span className="rating__stars" aria-hidden="true">
        <span className="rating__base">★★★★★</span>
        <span className="rating__fill" style={{ width }}>
          ★★★★★
        </span>
      </span>
      {showValue ? <span className="rating__value">{rating.toFixed(1)}</span> : null}
      {count !== undefined ? <span className="rating__count">({formatNumber(count)})</span> : null}
    </span>
  );
}
