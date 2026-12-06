import type { Category } from '@/types';
import { useI18n } from '@/contexts/I18nContext';

export type PriceFilter = 'all' | 'p1' | 'p2' | 'p3' | 'p4';

export const PRICE_FILTER_KEYS: { value: PriceFilter; labelKey: string }[] = [
  { value: 'all', labelKey: 'filters.priceAll' },
  { value: 'p1', labelKey: 'filters.price1' },
  { value: 'p2', labelKey: 'filters.price2' },
  { value: 'p3', labelKey: 'filters.price3' },
  { value: 'p4', labelKey: 'filters.price4' },
];

export function matchesPrice(value: number, filter: PriceFilter): boolean {
  switch (filter) {
    case 'p1':
      return value < 50;
    case 'p2':
      return value >= 50 && value < 100;
    case 'p3':
      return value >= 100 && value < 300;
    case 'p4':
      return value >= 300;
    default:
      return true;
  }
}

interface FilterPanelProps {
  category?: Category;
  subcategory: string;
  onSubcategoryChange: (value: string) => void;
  price: PriceFilter;
  onPriceChange: (value: PriceFilter) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
}

export function FilterPanel({
  category,
  subcategory,
  onSubcategoryChange,
  price,
  onPriceChange,
  inStockOnly,
  onInStockChange,
}: FilterPanelProps) {
  const { t, tx } = useI18n();

  return (
    <div className="filter-panel">
      {category ? (
        <div className="filter-group">
          <h3 className="filter-group__title">{t('filters.subcategory')}</h3>
          <div className="filter-options">
            <button
              type="button"
              className={`filter-chip${subcategory === 'all' ? ' is-active' : ''}`}
              aria-pressed={subcategory === 'all'}
              onClick={() => onSubcategoryChange('all')}
            >
              {t('filters.all')}
            </button>
            {category.subcategories.map((sub) => (
              <button
                type="button"
                key={sub.slug}
                className={`filter-chip${subcategory === sub.slug ? ' is-active' : ''}`}
                aria-pressed={subcategory === sub.slug}
                onClick={() => onSubcategoryChange(sub.slug)}
              >
                {tx(sub.name)}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="filter-group">
        <h3 className="filter-group__title">{t('filters.price')}</h3>
        <div className="filter-options filter-options--column">
          {PRICE_FILTER_KEYS.map((option) => (
            <label className="filter-radio" key={option.value}>
              <input
                type="radio"
                name="price-filter"
                value={option.value}
                checked={price === option.value}
                onChange={() => onPriceChange(option.value)}
              />
              <span>{t(option.labelKey)}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="filter-group__title">{t('filters.availability')}</h3>
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => onInStockChange(event.target.checked)}
          />
          <span>{t('filters.inStock')}</span>
        </label>
      </div>
    </div>
  );
}
