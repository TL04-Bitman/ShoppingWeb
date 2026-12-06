import type { LocaleText, Product, VariantGroup } from '@/types';

export function variantKey(productId: string, optionIds: string[]): string {
  return `${productId}::${optionIds.join('|')}`;
}

export function defaultOptionIds(product: Product): string[] {
  return product.variants.map((group) => group.options[0]?.id ?? '');
}

export function optionLabels(product: Product, optionIds: string[]): LocaleText[] {
  return product.variants.map((group, index) => {
    const option = group.options.find((item) => item.id === optionIds[index]);
    return option ? option.label : group.options[0].label;
  });
}

export function optionLabelText(labels: LocaleText[]): string {
  return labels.map((label) => `${label.zh} / ${label.en}`).join(' · ');
}

export function describeOptions(product: Product, optionIds: string[], lang: 'zh' | 'en'): string {
  return product.variants
    .map((group: VariantGroup, index: number) => {
      const option = group.options.find((item) => item.id === optionIds[index]);
      return option ? option.label[lang] : group.options[0].label[lang];
    })
    .join(' / ');
}
