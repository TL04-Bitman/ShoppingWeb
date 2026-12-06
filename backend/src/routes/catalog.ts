import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { errors } from '../lib/errors';
import { yuanToCents } from '../lib/money';
import { banners } from '../data/static';
import { categoryDto, productListDto, productDetailDto, reviewDto } from '../lib/serializers';

const SORTS = ['recommended', 'sales', 'price_asc', 'price_desc'] as const;

export function catalogRoutes(app: FastifyInstance): void {
  app.get('/categories', async () => {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { subcategories: true },
    });
    return { data: categories.map(categoryDto) };
  });

  app.get('/banners', async () => ({ data: banners }));

  app.get('/products', async (request) => {
    const query = (request.query ?? {}) as Record<string, unknown>;
    const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);
    const pageSize = Math.min(48, Math.max(1, parseInt(String(query.pageSize ?? '12'), 10) || 12));
    const sort = SORTS.includes(query.sort as (typeof SORTS)[number]) ? query.sort : 'recommended';
    const keyword = String(query.q ?? '').trim().slice(0, 80).toLowerCase();
    const category = String(query.category ?? '');
    const subcategory = String(query.subcategory ?? '');
    const tag = String(query.tag ?? '');
    const minPrice = query.minPrice !== undefined && query.minPrice !== '' ? Number(query.minPrice) : undefined;
    const maxPrice = query.maxPrice !== undefined && query.maxPrice !== '' ? Number(query.maxPrice) : undefined;
    const inStock = query.inStock === 'true' || query.inStock === true;

    // 演示数据量小，全量加载后应用层过滤/排序/分页，逻辑清晰且避免拼接 SQL。
    const rows = await prisma.product.findMany({
      where: { status: 'active', deletedAt: null },
      include: { category: true, subcategory: true },
    });

    const list = rows.filter((product: any) => {
      if (category && product.category?.slug !== category) return false;
      if (subcategory && product.subcategory?.slug !== subcategory) return false;
      if (tag) {
        const tags = Array.isArray(product.tags) ? product.tags : [];
        if (!tags.includes(tag)) return false;
      }
      if (minPrice !== undefined && Number.isFinite(minPrice) && product.priceCents < yuanToCents(minPrice)) return false;
      if (maxPrice !== undefined && Number.isFinite(maxPrice) && product.priceCents > yuanToCents(maxPrice)) return false;
      if (inStock && product.stock <= 0) return false;
      if (keyword) {
        const haystack = [
          product.nameZh, product.nameEn, product.descriptionZh, product.descriptionEn,
          product.specZh, product.specEn, product.sku,
          product.category?.nameZh ?? '', product.category?.nameEn ?? '',
          product.subcategory?.nameZh ?? '', product.subcategory?.nameEn ?? '',
        ].join(' ').toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });

    list.sort((a: any, b: any) => {
      switch (sort) {
        case 'sales':
          return b.salesCount - a.salesCount;
        case 'price_asc':
          return a.priceCents - b.priceCents;
        case 'price_desc':
          return b.priceCents - a.priceCents;
        default:
          return b.salesCount - a.salesCount;
      }
    });

    const total = list.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const start = (page - 1) * pageSize;
    const pageItems = list.slice(start, start + pageSize);

    return {
      data: pageItems.map(productListDto),
      meta: { page, pageSize, total, totalPages, requestId: request.id },
    };
  });

  app.get('/products/:idOrSku', async (request) => {
    const { idOrSku } = request.params as { idOrSku: string };
    const product = await prisma.product.findFirst({
      where: { sku: idOrSku, status: 'active', deletedAt: null },
      include: {
        category: true,
        subcategory: true,
        variants: { include: { options: true } },
        specs: true,
      },
    });
    if (!product) {
      throw errors.notFound('商品不存在');
    }
    return { data: productDetailDto(product) };
  });

  app.get('/products/:id/reviews', async (request) => {
    const { id } = request.params as { id: string };
    const query = (request.query ?? {}) as Record<string, unknown>;
    const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);
    const pageSize = Math.min(20, Math.max(1, parseInt(String(query.pageSize ?? '5'), 10) || 5));
    const ratingRaw = query.rating !== undefined && query.rating !== '' ? Number(query.rating) : undefined;
    const rating = ratingRaw !== undefined && Number.isFinite(ratingRaw) ? Math.min(5, Math.max(1, ratingRaw)) : undefined;
    const withSummary = query.withSummary === 'true' || query.withSummary === true;

    const product = await prisma.product.findFirst({ where: { sku: id } });
    if (!product) {
      throw errors.notFound('商品不存在');
    }

    const where: any = { productId: product.id, status: 'published' };
    if (rating) where.rating = rating;

    const [total, reviews, grouped] = await Promise.all([
      prisma.review.count({ where }),
      prisma.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.review.groupBy({ by: ['rating'], where, _count: { rating: true } }),
    ]);

    const distribution: Record<string, number> = { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 };
    grouped.forEach((g) => {
      distribution[String(g.rating)] = g._count.rating;
    });

    const data: any = { items: reviews.map(reviewDto) };
    if (withSummary) {
      data.summary = {
        rating: Math.round(product.rating * 10) / 10,
        total,
        distribution,
      };
    }

    const totalPages = Math.ceil(total / pageSize) || 1;
    return { data, meta: { page, pageSize, total, totalPages, requestId: request.id } };
  });
}
