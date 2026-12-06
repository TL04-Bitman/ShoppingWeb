import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { categories } from '@/data/categories';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';

interface ColorStyle extends CSSProperties {
  '--tile-bg': string;
  '--tile-accent': string;
}

export function CategoryQuick() {
  const { t, tx } = useI18n();
  return (
    <section className="section container">
      <div className="section-header">
        <div>
          <h2 className="section-header__title">{t('home.categoryTitle')}</h2>
          <p className="section-header__subtitle">{t('home.categorySub')}</p>
        </div>
      </div>
      <div className="category-quick">
        {categories.map((category) => (
          <Link
            className="category-quick__item"
            key={category.slug}
            to={`/category/${category.slug}`}
            style={
              {
                '--tile-bg': category.palette[0],
                '--tile-accent': category.palette[2],
              } as ColorStyle
            }
          >
            <span className="category-quick__icon" aria-hidden="true">
              <Icon name={category.icon} size={26} strokeWidth={1.5} />
            </span>
            <strong>{tx(category.name)}</strong>
            <small>{tx(category.tagline)}</small>
          </Link>
        ))}
      </div>
    </section>
  );
}
