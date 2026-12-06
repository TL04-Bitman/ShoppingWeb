import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { errors } from '../lib/errors';
import { parse } from '../lib/validate';
import { requireUser } from '../lib/auth';
import { calcShipping } from '../lib/pricing';
import { generateOrderNo } from '../lib/id';
import { canTransition, getTransition, type OrderAction } from '../lib/order-state';
import { orderDto } from '../lib/serializers';

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        optionIds: z.array(z.string()).default([]),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1),
  addressId: z.string().optional(),
  address: z
    .object({
      name: z.string().min(1).max(30),
      phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的 11 位手机号'),
      province: z.string().min(1),
      city: z.string().min(1),
      district: z.string().min(1),
      detail: z.string().min(5).max(120),
      postalCode: z.string().optional(),
    })
    .optional(),
  delivery: z.enum(['standard', 'express']).default('standard'),
  payment: z.enum(['online', 'cod']).default('online'),
  note: z.string().max(200).optional(),
});

function resolveOptions(product: any, optionIds: string[]) {
  const labels: { zh: string; en: string }[] = [];
  const usedGroups = new Set<string>();
  let extra = 0;
  for (const oid of optionIds) {
    let found = false;
    for (const group of product.variants ?? []) {
      const option = (group.options ?? []).find((o: any) => o.code === oid);
      if (option) {
        if (usedGroups.has(group.code)) {
          throw errors.validation([{ field: 'optionIds', message: '同一规格组只能选择一个选项' }]);
        }
        usedGroups.add(group.code);
        labels.push({ zh: option.labelZh, en: option.labelEn });
        extra += option.extraPriceCents;
        found = true;
        break;
      }
    }
    if (!found) {
      throw errors.validation([{ field: 'optionIds', message: '规格选项不存在' }]);
    }
  }
  return { labels, extra };
}

async function resolveLines(tx: any, items: { productId: string; optionIds: string[]; quantity: number }[]) {
  const lines = [];
  for (const item of items) {
    const product = await tx.product.findFirst({
      where: { sku: item.productId, status: 'active', deletedAt: null },
      include: { category: true, variants: { include: { options: true } } },
    });
    if (!product) throw errors.notFound(`商品 ${item.productId} 不存在`);
    const { labels, extra } = resolveOptions(product, item.optionIds);
    const unitPriceCents = product.priceCents + extra;
    if (item.quantity > product.stock) {
      throw errors.outOfStock(`商品 ${product.sku} 库存不足，剩余 ${product.stock} 件`);
    }
    lines.push({
      product,
      sku: product.sku,
      nameZh: product.nameZh,
      nameEn: product.nameEn,
      specZh: product.specZh,
      specEn: product.specEn,
      optionLabels: labels,
      category: product.category?.slug ?? '',
      palette: product.palette,
      unitPriceCents,
      quantity: item.quantity,
    });
  }
  return lines;
}

function parseAddressId(raw: string): number {
  const num = Number(String(raw).replace(/^addr_/, ''));
  if (!Number.isInteger(num) || num <= 0) throw errors.validation([{ field: 'addressId', message: '地址不存在' }]);
  return num;
}

async function loadOrderForUser(orderNo: string, userId: number) {
  const order = await prisma.order.findUnique({
    where: { orderNo },
    include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
  });
  if (!order) throw errors.notFound('订单不存在');
  if (order.userId !== userId) throw errors.forbidden('无权访问该订单');
  return order;
}

export function orderRoutes(app: FastifyInstance): void {
  app.post('/orders', { preHandler: requireUser }, async (request, reply) => {
    const body = parse(createOrderSchema, request.body);
    if (!body.addressId && !body.address) {
      throw errors.validation([{ field: 'address', message: '请提供收货地址' }]);
    }
    const userId = request.userId!;
    const idempotencyHeader = request.headers['idempotency-key'];
    const idempotencyKey = idempotencyHeader ? String(idempotencyHeader) : undefined;

    const order = await prisma.$transaction(async (tx) => {
      if (idempotencyKey) {
        const existing = await tx.order.findUnique({
          where: { userId_idempotencyKey: { userId, idempotencyKey } },
        });
        if (existing) {
          return tx.order.findUnique({
            where: { orderNo: existing.orderNo },
            include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
          });
        }
      }

      let addressSnapshot: any;
      if (body.addressId) {
        const address = await tx.address.findFirst({
          where: { id: parseAddressId(body.addressId), userId, deletedAt: null },
        });
        if (!address) throw errors.validation([{ field: 'addressId', message: '地址不存在' }]);
        addressSnapshot = {
          name: address.recipient,
          phone: address.phone,
          province: address.province,
          city: address.city,
          district: address.district,
          detail: address.detail,
          postalCode: address.postalCode ?? undefined,
        };
      } else {
        addressSnapshot = body.address as Record<string, unknown>;
      }

      const lines = await resolveLines(tx, body.items);
      const goodsTotalCents = lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0);
      const shippingFeeCents = calcShipping(body.delivery, goodsTotalCents);
      const totalAmountCents = goodsTotalCents + shippingFeeCents;
      const status = body.payment === 'online' ? 'pending_payment' : 'pending_shipment';

      const sorted = [...lines].sort((a, b) => a.sku.localeCompare(b.sku));
      for (const line of sorted) {
        const result = await tx.product.updateMany({
          where: { id: line.product.id, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity }, salesCount: { increment: line.quantity } },
        });
        if (result.count !== 1) {
          throw errors.outOfStock(`商品 ${line.sku} 库存不足`);
        }
      }

      const created = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          userId,
          status,
          goodsAmountCents: goodsTotalCents,
          shippingFeeCents,
          discountCents: 0,
          totalAmountCents,
          deliveryMethod: body.delivery,
          paymentMethod: body.payment,
          note: body.note ?? null,
          addressSnapshot,
          idempotencyKey: idempotencyKey ?? null,
          items: {
            create: lines.map((line) => ({
              productId: line.product.id,
              skuSnapshot: line.sku,
              nameZhSnapshot: line.nameZh,
              nameEnSnapshot: line.nameEn,
              specZhSnapshot: line.specZh,
              specEnSnapshot: line.specEn,
              optionSnapshot: line.optionLabels,
              category: line.category,
              palette: line.palette,
              unitPriceCents: line.unitPriceCents,
              quantity: line.quantity,
              subtotalCents: line.unitPriceCents * line.quantity,
            })),
          },
          statusLogs: { create: { toStatus: status, actor: 'user' } },
        },
        include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
      });

      const cart = await tx.cart.findUnique({ where: { userId } });
      if (cart) {
        const productIds = lines.map((l) => l.product.id);
        await tx.cartItem.deleteMany({ where: { cartId: cart.id, productId: { in: productIds } } });
      }
      return created;
    });

    return reply.status(201).send({ data: orderDto(order) });
  });

  app.get('/orders', { preHandler: requireUser }, async (request) => {
    const query = (request.query ?? {}) as Record<string, unknown>;
    const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);
    const pageSize = Math.min(48, Math.max(1, parseInt(String(query.pageSize ?? '10'), 10) || 10));
    const status = query.status ? String(query.status) : 'all';

    const where: any = { userId: request.userId! };
    if (status !== 'all') where.status = status;

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
      }),
    ]);

    const totalPages = Math.ceil(total / pageSize) || 1;
    return { data: orders.map(orderDto), meta: { page, pageSize, total, totalPages, requestId: request.id } };
  });

  app.get('/orders/:orderNo', { preHandler: requireUser }, async (request) => {
    const { orderNo } = request.params as { orderNo: string };
    const order = await loadOrderForUser(orderNo, request.userId!);
    return { data: orderDto(order) };
  });

  app.post('/orders/:orderNo/pay', { preHandler: requireUser }, async (request) => {
    const { orderNo } = request.params as { orderNo: string };
    const order = await applyTransition(orderNo, request.userId!, 'pay');
    return { data: orderDto(order) };
  });

  app.post('/orders/:orderNo/cancel', { preHandler: requireUser }, async (request) => {
    const { orderNo } = request.params as { orderNo: string };
    const order = await applyTransition(orderNo, request.userId!, 'cancel');
    return { data: orderDto(order) };
  });

  app.post('/orders/:orderNo/confirm-receipt', { preHandler: requireUser }, async (request) => {
    const { orderNo } = request.params as { orderNo: string };
    const order = await applyTransition(orderNo, request.userId!, 'confirmReceipt');
    return { data: orderDto(order) };
  });

  // 后台发货：演示环境未接管理端鉴权，正式环境需校验 admin 角色。
  app.post('/admin/orders/:orderNo/ship', async (request) => {
    const { orderNo } = request.params as { orderNo: string };
    const order = await prisma.order.findUnique({
      where: { orderNo },
      include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
    });
    if (!order) throw errors.notFound('订单不存在');
    if (!canTransition(order.status, 'ship')) throw errors.invalidState('当前状态不允许发货');

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.order.updateMany({
        where: { orderNo, status: order.status },
        data: { status: 'pending_receipt', shippedAt: new Date() },
      });
      if (res.count !== 1) throw errors.invalidState('当前状态不允许发货');
      await tx.orderStatusLog.create({
        data: { orderId: order.id, fromStatus: order.status, toStatus: 'pending_receipt', actor: 'admin' },
      });
      return tx.order.findUnique({
        where: { orderNo },
        include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
      });
    });
    return { data: orderDto(updated) };
  });
}

async function applyTransition(orderNo: string, userId: number, action: OrderAction) {
  const order = await loadOrderForUser(orderNo, userId);
  if (!canTransition(order.status, action)) throw errors.invalidState('当前状态不允许该操作');
  const transition = getTransition(action);

  const updated = await prisma.$transaction(async (tx) => {
    const data: any = { status: transition.to };
    data[transition.timeField] = new Date();

    const res = await tx.order.updateMany({
      where: { orderNo, status: order.status },
      data,
    });
    if (res.count !== 1) throw errors.invalidState('当前状态不允许该操作');

    if (action === 'cancel') {
      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
      for (const item of items) {
        if (item.productId) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity }, salesCount: { decrement: item.quantity } },
          });
        }
      }
    }

    await tx.orderStatusLog.create({
      data: { orderId: order.id, fromStatus: order.status, toStatus: transition.to, actor: 'user' },
    });

    return tx.order.findUnique({
      where: { orderNo },
      include: { items: true, user: true, statusLogs: { orderBy: { createdAt: 'asc' } } },
    });
  });

  return updated!;
}
