import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { errors } from '../lib/errors';
import { parse } from '../lib/validate';
import { requireUser } from '../lib/auth';
import { calcShipping } from '../lib/pricing';
import { formatPrice } from '../lib/money';

const addItemSchema = z.object({
  productId: z.string().min(1),
  optionIds: z.array(z.string()).default([]),
  quantity: z.number().int().min(1).max(99).default(1),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(1).max(99).optional(),
  selected: z.boolean().optional(),
});

const mergeSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      optionIds: z.array(z.string()).default([]),
      quantity: z.number().int().min(1).max(99).default(1),
    }),
  ),
});

function optionLabelsFor(product: any, optionIds: string[]): { zh: string; en: string }[] {
  const labels: { zh: string; en: string }[] = [];
  const groups = product.variants ?? [];
  for (const oid of optionIds) {
    for (const group of groups) {
      const option = (group.options ?? []).find((o: any) => o.code === oid);
      if (option) {
        labels.push({ zh: option.labelZh, en: option.labelEn });
        break;
      }
    }
  }
  return labels;
}

function variantKeyFor(product: any, optionIds: string[]): string {
  const groups = product.variants ?? [];
  const usedGroups = new Set<string>();
  for (const oid of optionIds) {
    let found = false;
    for (const group of groups) {
      if ((group.options ?? []).some((o: any) => o.code === oid)) {
        if (usedGroups.has(group.code)) {
          throw errors.validation([{ field: 'optionIds', message: '同一规格组只能选择一个选项' }]);
        }
        usedGroups.add(group.code);
        found = true;
        break;
      }
    }
    if (!found) {
      throw errors.validation([{ field: 'optionIds', message: '规格选项不存在' }]);
    }
  }
  return optionIds.join('|');
}

async function loadProductBySku(sku: string) {
  const product = await prisma.product.findFirst({
    where: { sku, status: 'active', deletedAt: null },
    include: { variants: { include: { options: true } } },
  });
  if (!product) throw errors.notFound('商品不存在');
  return product;
}

function extraCentsFor(product: any, optionIds: string[]): number {
  let extra = 0;
  const groups = product.variants ?? [];
  for (const oid of optionIds) {
    for (const group of groups) {
      const option = (group.options ?? []).find((o: any) => o.code === oid);
      if (option) {
        extra += option.extraPriceCents;
        break;
      }
    }
  }
  return extra;
}

function cartItemDto(item: any) {
  const product = item.product;
  const optionIds = Array.isArray(item.optionIds) ? item.optionIds : [];
  const unitPriceCents = product.priceCents + extraCentsFor(product, optionIds);
  return {
    itemId: item.id,
    productId: product.sku,
    name: { zh: product.nameZh, en: product.nameEn },
    spec: { zh: product.specZh, en: product.specEn },
    optionIds,
    optionLabels: optionLabelsFor(product, optionIds),
    unitPriceCents,
    unitPrice: formatPrice(unitPriceCents),
    quantity: item.quantity,
    selected: item.selected,
    subtotalCents: unitPriceCents * item.quantity,
  };
}

function cartDto(cart: any) {
  const items = (cart?.items ?? []).map(cartItemDto);
  const selectedItems = items.filter((i: any) => i.selected);
  const goodsTotalCents = selectedItems.reduce((sum: number, i: any) => sum + i.subtotalCents, 0);
  const shippingFeeCents = calcShipping('standard', goodsTotalCents);
  const selectedCount = selectedItems.reduce((sum: number, i: any) => sum + i.quantity, 0);
  return {
    items,
    selectedCount,
    goodsTotalCents,
    shippingFeeCents,
    totalCents: goodsTotalCents + shippingFeeCents,
  };
}

async function loadCart(userId: number) {
  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: { include: { variants: { include: { options: true } } } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
}

export function cartRoutes(app: FastifyInstance): void {
  app.get('/cart', { preHandler: requireUser }, async (request) => {
    const cart = await loadCart(request.userId!);
    return { data: cartDto(cart) };
  });

  app.post('/cart/items', { preHandler: requireUser }, async (request) => {
    const body = parse(addItemSchema, request.body);
    const product = await loadProductBySku(body.productId);
    const variantKey = variantKeyFor(product, body.optionIds);

    let cart = await prisma.cart.findUnique({ where: { userId: request.userId! } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: request.userId! } });
    }

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId_variantKey: { cartId: cart.id, productId: product.id, variantKey } },
    });
    const newQuantity = (existing?.quantity ?? 0) + body.quantity;
    if (newQuantity > product.stock) {
      throw errors.outOfStock(`库存不足，最多可购买 ${product.stock} 件`);
    }
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQuantity, selected: true },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          variantKey,
          optionIds: body.optionIds,
          quantity: body.quantity,
          selected: true,
        },
      });
    }
    const refreshed = await loadCart(request.userId!);
    return { data: cartDto(refreshed) };
  });

  app.patch('/cart/items/:itemId', { preHandler: requireUser }, async (request) => {
    const itemId = Number((request.params as { itemId: string }).itemId);
    const body = parse(updateItemSchema, request.body);
    const cart = await prisma.cart.findUnique({ where: { userId: request.userId! } });
    const item = cart
      ? await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id }, include: { product: true } })
      : null;
    if (!item) throw errors.notFound('购物车条目不存在');

    if (body.quantity !== undefined && body.quantity > item.product.stock) {
      throw errors.outOfStock('库存不足');
    }
    await prisma.cartItem.update({
      where: { id: itemId },
      data: {
        quantity: body.quantity ?? item.quantity,
        selected: body.selected ?? item.selected,
      },
    });
    const refreshed = await loadCart(request.userId!);
    return { data: cartDto(refreshed) };
  });

  app.put('/cart/selection', { preHandler: requireUser }, async (request) => {
    const body = parse(z.object({ selected: z.boolean() }), request.body);
    const cart = await prisma.cart.findUnique({ where: { userId: request.userId! } });
    if (cart) {
      await prisma.cartItem.updateMany({ where: { cartId: cart.id }, data: { selected: body.selected } });
    }
    const refreshed = await loadCart(request.userId!);
    return { data: cartDto(refreshed) };
  });

  app.delete('/cart/items/:itemId', { preHandler: requireUser }, async (request) => {
    const itemId = Number((request.params as { itemId: string }).itemId);
    const cart = await prisma.cart.findUnique({ where: { userId: request.userId! } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
    }
    const refreshed = await loadCart(request.userId!);
    return { data: cartDto(refreshed) };
  });

  app.delete('/cart', { preHandler: requireUser }, async (request) => {
    const cart = await prisma.cart.findUnique({ where: { userId: request.userId! } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    const refreshed = await loadCart(request.userId!);
    return { data: cartDto(refreshed) };
  });

  app.post('/cart/merge', { preHandler: requireUser }, async (request) => {
    const body = parse(mergeSchema, request.body);
    let cart = await prisma.cart.findUnique({ where: { userId: request.userId! } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: request.userId! } });
    }

    for (const line of body.items) {
      const product = await loadProductBySku(line.productId);
      const variantKey = variantKeyFor(product, line.optionIds);
      const existing = await prisma.cartItem.findUnique({
        where: { cartId_productId_variantKey: { cartId: cart.id, productId: product.id, variantKey } },
      });
      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Math.min(existing.quantity + line.quantity, product.stock), selected: true },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId: product.id,
            variantKey,
            optionIds: line.optionIds,
            quantity: Math.min(line.quantity, product.stock),
            selected: true,
          },
        });
      }
    }
    const refreshed = await loadCart(request.userId!);
    return { data: cartDto(refreshed) };
  });
}
