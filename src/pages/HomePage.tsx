import { getProductsByTag } from '@/data/products';
import { useI18n } from '@/contexts/I18nContext';
import { usePageTitle } from '@/hooks/ui';
import { BrandStory } from '@/components/home/BrandStory';
import { CategoryPanel } from '@/components/home/CategoryPanel';
import { CategoryQuick } from '@/components/home/CategoryQuick';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { HeroPromos } from '@/components/home/HeroPromos';
import { ServiceStrip } from '@/components/home/ServiceStrip';
import { ProductSection } from '@/components/product/ProductSection';

export function HomePage() {
  const { t } = useI18n();
  usePageTitle(t('meta.home'));

  const featured = getProductsByTag('featured').slice(0, 4);
  const popular = getProductsByTag('popular').slice(0, 4);
  const homeLiving = getProductsByTag('home-living').slice(0, 4);

  return (
    <>
      <h1 className="sr-only">
        {t('brand.name')} · {t('brand.tagline')}
      </h1>

      <div className="hero container">
        <CategoryPanel />
        <HeroCarousel />
        <HeroPromos />
      </div>

      <ServiceStrip />
      <CategoryQuick />

      <ProductSection
        title={t('home.featured')}
        subtitle={t('home.featuredDesc')}
        linkTo="/search"
        linkLabel={t('common.viewMore')}
        products={featured}
      />
      <ProductSection
        title={t('home.popular')}
        subtitle={t('home.popularDesc')}
        linkTo="/search"
        linkLabel={t('common.viewMore')}
        products={popular}
      />
      <ProductSection
        title={t('home.homeLiving')}
        subtitle={t('home.homeLivingDesc')}
        linkTo="/category/home"
        linkLabel={t('common.viewMore')}
        products={homeLiving}
      />

      <BrandStory />
    </>
  );
}
