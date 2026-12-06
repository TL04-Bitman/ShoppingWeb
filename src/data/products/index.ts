import type { Product } from '@/types';
import { createProducts } from '../productFactory';
import { categories } from '../categories';
import { babySeeds } from './baby';
import { beautySeeds } from './beauty';
import { digitalSeeds } from './digital';
import { fashionSeeds } from './fashion';
import { foodSeeds } from './food';
import { homeSeeds } from './home';
import { sportsSeeds } from './sports';
import { stationerySeeds } from './stationery';

export const products: Product[] = createProducts([
  ...homeSeeds,
  ...digitalSeeds,
  ...beautySeeds,
  ...foodSeeds,
  ...fashionSeeds,
  ...babySeeds,
  ...sportsSeeds,
  ...stationerySeeds,
]);

const productMap = new Map(products.map((product) => [product.id, product]));

export function getProduct(id: string | undefined): Product | undefined {
  if (!id) {
    return undefined;
  }
  return productMap.get(id);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((product) => product.category === category);
}

export function getProductsByTag(tag: string): Product[] {
  return products.filter((product) => product.tags.includes(tag));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (item) => item.category === product.category && item.id !== product.id,
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const otherCategories = products.filter((item) => item.category !== product.category);
  return [...sameCategory, ...otherCategories].slice(0, limit);
}

const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').trim();

const taxonomyText = new Map<string, string>();
categories.forEach((category) => {
  taxonomyText.set(
    `category:${category.slug}`,
    `${category.name.zh} ${category.name.en} ${category.tagline.zh} ${category.tagline.en}`,
  );
  category.subcategories.forEach((sub) => {
    taxonomyText.set(
      `subcategory:${category.slug}:${sub.slug}`,
      `${sub.name.zh} ${sub.name.en}`,
    );
  });
});

export function searchProducts(query: string): Product[] {
  const keyword = normalize(query);
  if (!keyword) {
    return products;
  }
  return products.filter((product) => {
    const haystack = [
      product.name.zh,
      product.name.en,
      product.description.zh,
      product.description.en,
      product.spec.zh,
      product.spec.en,
      product.category,
      product.subcategory,
      taxonomyText.get(`category:${product.category}`) ?? '',
      taxonomyText.get(`subcategory:${product.category}:${product.subcategory}`) ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(keyword);
  });
}
