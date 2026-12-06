import { Link } from 'react-router-dom';
import { categories } from '@/data/categories';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';

export function CategoryPanel() {
  const { t, tx } = useI18n();
  return (
    <aside className="category-panel" aria-label={t('nav.categories')}>
      <div className="category-panel__head">
        <Icon name="menu" size={18} />
        <span>{t('nav.allCategories')}</span>
      </div>
      <ul className="category-panel__list">
        {categories.map((category) => (
          <li className="category-panel__item" key={category.slug}>
            <Link className="category-panel__link" to={`/category/${category.slug}`}>
              <span
                className="category-panel__icon"
                style={{ backgroundColor: category.palette[0], color: category.palette[2] }}
                aria-hidden="true"
              >
                <Icon name={category.icon} size={16} />
              </span>
              <span className="category-panel__name">{tx(category.name)}</span>
              <Icon name="chevron-right" size={14} className="category-panel__chevron" />
            </Link>

            <div className="category-panel__flyout">
              <div className="category-panel__flyout-head">
                <strong>{tx(category.name)}</strong>
                <Link to={`/category/${category.slug}`}>
                  {t('home.shopCategory', { name: tx(category.name) })}
                  <Icon name="arrow-right" size={14} />
                </Link>
              </div>
              <ul className="category-panel__subs">
                {category.subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <Link to={`/category/${category.slug}?sub=${sub.slug}`}>{tx(sub.name)}</Link>
                  </li>
                ))}
              </ul>
              <p className="category-panel__hint">{tx(category.tagline)}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link className="category-panel__more" to="/search">
        {t('nav.allProducts')}
        <Icon name="arrow-right" size={14} />
      </Link>
    </aside>
  );
}
