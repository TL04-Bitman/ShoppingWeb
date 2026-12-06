import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { categories, getCategory } from '@/data/categories';
import { products, searchProducts } from '@/data/products';
import { useI18n } from '@/contexts/I18nContext';
import { usePageTitle, usePrefersReducedMotion } from '@/hooks/ui';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { ProductCard } from '@/components/product/ProductCard';
import { FilterPanel, matchesPrice, type PriceFilter } from '@/components/catalog/FilterPanel';
import { NotFoundPage } from '@/pages/NotFoundPage';

type SortKey = 'default' | 'sales' | 'price-asc' | 'price-desc';

const PAGE_SIZE = 8;

function FilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="filter-tag"
      onClick={onRemove}
      aria-label={`${t('common.remove')} ${label}`}
    >
      {label}
      <Icon name="close" size={12} />
    </button>
  );
}

export function CategoryPage({ mode }: { mode: 'category' | 'search' }) {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { t, tx } = useI18n();
  const reducedMotion = usePrefersReducedMotion();

  const category = mode === 'category' ? getCategory(slug) : undefined;
  const query = mode === 'search' ? (searchParams.get('q') ?? '').trim() : '';
  const subParam = searchParams.get('sub') ?? 'all';

  const pageTitle =
    mode === 'search'
      ? query
        ? t('category.resultsFor', { query })
        : t('search.allProducts')
      : category
        ? tx(category.name)
        : t('meta.notfound');
  usePageTitle(pageTitle);

  const [subcategory, setSubcategory] = useState(subParam);
  const [price, setPrice] = useState<PriceFilter>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('default');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filterOpen, setFilterOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSubcategory(subParam);
    setPrice('all');
    setInStockOnly(false);
    setSort('default');
    setVisibleCount(PAGE_SIZE);
    setFilterOpen(false);
  }, [slug, query, subParam]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [subcategory, price, inStockOnly, sort]);

  const base = useMemo(() => {
    if (mode === 'search') {
      return query ? searchProducts(query) : products;
    }
    if (!category) {
      return [];
    }
    return products.filter((product) => product.category === category.slug);
  }, [mode, query, category]);

  const filtered = useMemo(() => {
    let list = base;
    if (subcategory !== 'all') {
      list = list.filter((product) => product.subcategory === subcategory);
    }
    if (price !== 'all') {
      list = list.filter((product) => matchesPrice(product.price, price));
    }
    if (inStockOnly) {
      list = list.filter((product) => product.stock > 0);
    }
    if (sort === 'sales') {
      list = [...list].sort((a, b) => b.sales - a.sales);
    } else if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [base, subcategory, price, inStockOnly, sort]);

  const sortOptions: { value: SortKey; labelKey: string }[] = [
    { value: 'default', labelKey: 'sort.default' },
    { value: 'sales', labelKey: 'sort.sales' },
    { value: 'price-asc', labelKey: 'sort.priceAsc' },
    { value: 'price-desc', labelKey: 'sort.priceDesc' },
  ];

  const subcategoryLabel = category?.subcategories.find((sub) => sub.slug === subcategory);
  const priceLabelKey = price === 'all' ? null : `filters.price${price.slice(1)}`;
  const activeFilterCount =
    (subcategory !== 'all' ? 1 : 0) + (price !== 'all' ? 1 : 0) + (inStockOnly ? 1 : 0);

  const clearFilters = () => {
    setSubcategory('all');
    setPrice('all');
    setInStockOnly(false);
  };

  const visible = filtered.slice(0, visibleCount);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Math.ceil(visibleCount / PAGE_SIZE)));

  const goToPage = (page: number) => {
    setVisibleCount(page * PAGE_SIZE);
    gridRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  if (mode === 'category' && !category) {
    return <NotFoundPage />;
  }

  const renderFilters = () => (
    <FilterPanel
      category={category}
      subcategory={subcategory}
      onSubcategoryChange={setSubcategory}
      price={price}
      onPriceChange={setPrice}
      inStockOnly={inStockOnly}
      onInStockChange={setInStockOnly}
    />
  );

  return (
    <div className="container page page--listing">
      <Breadcrumbs
        items={[{ label: mode === 'search' ? t('search.title') : tx(category!.name) }]}
      />

      <header className="listing-head">
        <div>
          <p className="eyebrow">{mode === 'search' ? t('search.title') : t('meta.category')}</p>
          <h1 className="listing-head__title">
            {mode === 'search'
              ? query
                ? t('category.resultsFor', { query })
                : t('search.allProducts')
              : tx(category!.name)}
          </h1>
          <p className="listing-head__desc">
            {mode === 'search'
              ? query
                ? t('search.count', { count: filtered.length })
                : t('search.emptyQuery')
              : tx(category!.tagline)}
          </p>
        </div>
        <span className="listing-head__count">
          {t('category.count', { count: filtered.length })}
        </span>
      </header>

      {mode === 'search' ? (
        <div className="listing-quick-cats">
          <span>{t('nav.categories')}</span>
          {categories.map((item) => (
            <Link key={item.slug} to={`/category/${item.slug}`}>
              {tx(item.name)}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="listing-layout">
        <aside className="listing-sidebar" aria-label={t('filters.title')}>
          <div className="listing-sidebar__head">
            <h2>{t('filters.title')}</h2>
            {activeFilterCount > 0 ? (
              <button type="button" className="link-button" onClick={clearFilters}>
                {t('filters.clear')}
              </button>
            ) : null}
          </div>
          {renderFilters()}
        </aside>

        <div className="listing-main">
          <div className="listing-toolbar">
            <div className="listing-toolbar__left">
              <button
                type="button"
                className="filter-trigger"
                onClick={() => setFilterOpen(true)}
              >
                <Icon name="filter" size={17} />
                {t('category.filterButton')}
                {activeFilterCount > 0 ? (
                  <span className="filter-trigger__count">{activeFilterCount}</span>
                ) : null}
              </button>
              <span className="listing-toolbar__count">
                {t('category.count', { count: filtered.length })}
              </span>
            </div>

            <div className="sort-control">
              <span className="sort-control__label">{t('category.sortLabel')}</span>
              <div className="sort-tabs" role="group" aria-label={t('category.sortLabel')}>
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={sort === option.value ? 'is-active' : undefined}
                    aria-pressed={sort === option.value}
                    onClick={() => setSort(option.value)}
                  >
                    {t(option.labelKey)}
                  </button>
                ))}
              </div>
              <label className="sort-mobile">
                <span className="sr-only">{t('category.sortLabel')}</span>
                <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {activeFilterCount > 0 ? (
            <div className="active-filters">
              <span className="active-filters__label">{t('filters.selected')}</span>
              {subcategory !== 'all' && subcategoryLabel ? (
                <FilterTag
                  label={tx(subcategoryLabel.name)}
                  onRemove={() => setSubcategory('all')}
                />
              ) : null}
              {priceLabelKey ? (
                <FilterTag label={t(priceLabelKey)} onRemove={() => setPrice('all')} />
              ) : null}
              {inStockOnly ? (
                <FilterTag
                  label={t('filters.inStock')}
                  onRemove={() => setInStockOnly(false)}
                />
              ) : null}
              <button type="button" className="link-button" onClick={clearFilters}>
                {t('filters.clear')}
              </button>
            </div>
          ) : null}

          {filtered.length === 0 ? (
            <EmptyState
              icon="search"
              title={t('category.emptyTitle')}
              description={t('category.emptyDesc')}
            >
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                {t('category.clearFilters')}
              </button>
              <Link className="btn btn--ghost" to="/search">
                {t('category.otherCategories')}
              </Link>
            </EmptyState>
          ) : (
            <>
              <div className="product-grid product-grid--listing" ref={gridRef}>
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <div className="listing-footer">
                <span>
                  {visible.length < filtered.length
                    ? t('category.shown', { shown: visible.length, total: filtered.length })
                    : t('category.allShown')}
                </span>
                {visible.length < filtered.length ? (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    {t('category.loadMore')}
                  </button>
                ) : null}
              </div>

              {totalPages > 1 ? (
                <nav className="pagination" aria-label={t('category.pagination')}>
                  <button
                    type="button"
                    className="pagination__arrow"
                    disabled={currentPage <= 1}
                    onClick={() => goToPage(currentPage - 1)}
                    aria-label={t('category.prevPage')}
                  >
                    <Icon name="chevron-left" size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, pageIndex) => pageIndex + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={page === currentPage ? 'is-active' : undefined}
                      aria-current={page === currentPage ? 'page' : undefined}
                      aria-label={t('category.page', { page })}
                      onClick={() => goToPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="pagination__arrow"
                    disabled={currentPage >= totalPages}
                    onClick={() => goToPage(currentPage + 1)}
                    aria-label={t('category.nextPage')}
                  >
                    <Icon name="chevron-right" size={16} />
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </div>

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title={t('filters.title')}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={clearFilters}>
              {t('filters.reset')}
            </button>
            <button type="button" className="btn btn--primary" onClick={() => setFilterOpen(false)}>
              {t('filters.apply', { count: filtered.length })}
            </button>
          </>
        }
      >
        {renderFilters()}
      </Modal>
    </div>
  );
}
