import { Link } from 'react-router-dom';
import type { Product } from '@/types';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ProductCard } from '@/components/product/ProductCard';

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  linkTo?: string;
  linkLabel?: string;
  products: Product[];
}

export function ProductSection({ title, subtitle, linkTo, linkLabel, products }: ProductSectionProps) {
  if (products.length === 0) {
    return null;
  }
  return (
    <section className="section container">
      <SectionHeader title={title} subtitle={subtitle} linkTo={linkTo} linkLabel={linkLabel} />
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {linkTo && linkLabel ? (
        <div className="section__mobile-more">
          <Link className="btn btn--ghost" to={linkTo}>
            {linkLabel}
          </Link>
        </div>
      ) : null}
    </section>
  );
}
