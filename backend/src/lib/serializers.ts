import { formatPrice } from './money';
import type { LocaleText } from './locale';

/* eslint-disable @typescript-eslint/no-explicit-any */

function lt(zh: unknown, en: unknown): LocaleText {
  return { zh: String(zh ?? ''), en: String(en ?? '') };
}

export function categoryDto(category: any): any {
  return {
    slug: category.slug,
    name: lt(category.nameZh, category.nameEn),
    tagline: lt(category.taglineZh, category.taglineEn),
    icon: category.icon,
    palette: category.palette,
    subcategories: (category.subcategories ?? [])
      .slice()
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
      .map((sub: any) => ({ slug: sub.slug, name: lt(sub.nameZh, sub.nameEn) })),
  };
}

function paletteOf(value: unknown): [string, string, string] {
  if (Array.isArray(value) && value.length >= 3) {
    return [String(value[0]), String(value[1]), String(value[2])];
  }
  return ['#f7ede2', '#ead8c2', '#a97c52'];
}

export function productListDto(product: any): any {
  const categorySlug = product.category?.slug ?? '';
  const subSlug = product.subcategory?.slug ?? '';
  return {
    id: product.sku,
    sku: product.sku.toUpperCase(),
    name: lt(product.nameZh, product.nameEn),
    category: categorySlug,
    subcategory: subSlug,
    priceCents: product.priceCents,
    compareAtPriceCents: product.compareAtPriceCents ?? null,
    price: formatPrice(product.priceCents),
    stock: product.stock,
    sales: product.salesCount,
    rating: Math.round(product.rating * 10) / 10,
    reviewCount: product.reviewCount,
    badge: product.badge ?? null,
    spec: lt(product.specZh, product.specEn),
    description: lt(product.descriptionZh, product.descriptionEn),
    highlights: product.highlights ?? [],
    tags: product.tags ?? [],
    palette: paletteOf(product.palette),
  };
}

export function productDetailDto(product: any): any {
  const list = productListDto(product);
  return {
    ...list,
    variants: (product.variants ?? [])
      .slice()
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
      .map((group: any) => ({
        id: group.code,
        label: lt(group.nameZh, group.nameEn),
        options: (group.options ?? [])
          .slice()
          .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
          .map((opt: any) => ({ id: opt.code, label: lt(opt.labelZh, opt.labelEn) })),
      })),
    specs: (product.specs ?? [])
      .slice()
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
      .map((spec: any) => ({ label: lt(spec.labelZh, spec.labelEn), value: lt(spec.valueZh, spec.valueEn) })),
    details: product.details ?? [],
  };
}

export function reviewDto(review: any): any {
  const zhName = review.displayName || '';
  return {
    id: `rev_${review.id}`,
    user: { zh: zhName, en: zhName },
    rating: review.rating,
    date: review.createdAt.toISOString(),
    variant: { zh: review.variantText, en: review.variantText },
    content: lt(review.contentZh, review.contentEn),
  };
}

export function addressDto(address: any): any {
  return {
    id: `addr_${address.id}`,
    name: address.recipient,
    phone: address.phone,
    province: address.province,
    city: address.city,
    district: address.district,
    detail: address.detail,
    postalCode: address.postalCode ?? undefined,
    isDefault: address.isDefault,
  };
}

export function userDto(user: any, addresses: any[] = []): any {
  const account = user.email ?? user.phone ?? '';
  const masked =
    user.email && user.email.includes('@')
      ? `${user.email[0]}***@${user.email.split('@')[1]}`
      : account;
  return {
    id: `usr_${user.id}`,
    account: masked,
    type: user.email ? 'email' : 'phone',
    name: user.displayName || account.split('@')[0] || '',
    addresses: addresses.map(addressDto),
  };
}

export function orderDto(order: any): any {
  const items = (order.items ?? []).map((item: any) => ({
    productId: item.skuSnapshot,
    name: lt(item.nameZhSnapshot, item.nameEnSnapshot),
    spec: lt(item.specZhSnapshot, item.specEnSnapshot),
    optionLabels: item.optionSnapshot ?? [],
    unitPrice: item.unitPriceCents / 100,
    quantity: item.quantity,
    category: item.category,
    palette: paletteOf(item.palette),
  }));

  const timeline: { key: string; at: string }[] = [{ key: 'created', at: order.createdAt.toISOString() }];
  if (order.paidAt) timeline.push({ key: 'paid', at: order.paidAt.toISOString() });
  if (order.shippedAt) timeline.push({ key: 'shipped', at: order.shippedAt.toISOString() });
  if (order.completedAt) timeline.push({ key: 'completed', at: order.completedAt.toISOString() });
  if (order.cancelledAt) timeline.push({ key: 'cancelled', at: order.cancelledAt.toISOString() });

  return {
    id: order.orderNo,
    account: order.user?.email ?? order.user?.phone ?? '',
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    items,
    goodsTotal: order.goodsAmountCents / 100,
    shippingFee: order.shippingFeeCents / 100,
    total: order.totalAmountCents / 100,
    address: order.addressSnapshot,
    delivery: order.deliveryMethod,
    payment: order.paymentMethod,
    note: order.note ?? undefined,
    timeline,
  };
}
