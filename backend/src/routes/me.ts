import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { errors } from '../lib/errors';
import { parse } from '../lib/validate';
import { requireUser } from '../lib/auth';
import { addressDto, userDto } from '../lib/serializers';

const PHONE_RE = /^1[3-9]\d{9}$/;

const addressSchema = z.object({
  name: z.string().min(1, '请输入收货人姓名').max(30),
  phone: z.string().regex(PHONE_RE, '请输入有效的 11 位手机号'),
  province: z.string().min(1, '请选择省份'),
  city: z.string().min(1, '请选择城市'),
  district: z.string().min(1, '请选择区县'),
  detail: z.string().min(5, '详细地址至少 5 个字').max(120),
  postalCode: z.string().optional(),
  isDefault: z.boolean().optional(),
});

function parseAddressId(raw: string): number {
  const num = Number(String(raw).replace(/^addr_/, ''));
  if (!Number.isInteger(num) || num <= 0) {
    throw errors.notFound('地址不存在');
  }
  return num;
}

async function loadUserWithAddresses(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      addresses: {
        where: { deletedAt: null },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
      },
    },
  });
  if (!user) throw errors.unauthorized();
  return user;
}

export function meRoutes(app: FastifyInstance): void {
  app.get('/me', { preHandler: requireUser }, async (request) => {
    const user = await loadUserWithAddresses(request.userId!);
    return { data: userDto(user, user.addresses) };
  });

  app.patch('/me', { preHandler: requireUser }, async (request) => {
    const body = parse(z.object({ name: z.string().max(30).optional() }), request.body);
    const user = await prisma.user.update({
      where: { id: request.userId! },
      data: body.name !== undefined ? { displayName: body.name } : {},
      include: {
        addresses: {
          where: { deletedAt: null },
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        },
      },
    });
    return { data: userDto(user, user.addresses) };
  });

  app.get('/addresses', { preHandler: requireUser }, async (request) => {
    const addresses = await prisma.address.findMany({
      where: { userId: request.userId!, deletedAt: null },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });
    return { data: addresses.map(addressDto) };
  });

  app.post('/addresses', { preHandler: requireUser }, async (request, reply) => {
    const body = parse(addressSchema, request.body);
    if (body.postalCode && !/^\d{6}$/.test(body.postalCode)) {
      throw errors.validation([{ field: 'postal', message: '邮编为 6 位数字' }]);
    }

    const count = await prisma.address.count({ where: { userId: request.userId!, deletedAt: null } });
    const makeDefault = body.isDefault || count === 0;

    const created = await prisma.$transaction(async (tx) => {
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId: request.userId!, deletedAt: null },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          userId: request.userId!,
          recipient: body.name,
          phone: body.phone,
          province: body.province,
          city: body.city,
          district: body.district,
          detail: body.detail,
          postalCode: body.postalCode || null,
          isDefault: makeDefault,
        },
      });
    });

    return reply.status(201).send({ data: addressDto(created) });
  });

  app.patch('/addresses/:id', { preHandler: requireUser }, async (request) => {
    const id = parseAddressId((request.params as { id: string }).id);
    const body = parse(addressSchema.partial(), request.body);
    if (body.postalCode && !/^\d{6}$/.test(body.postalCode)) {
      throw errors.validation([{ field: 'postal', message: '邮编为 6 位数字' }]);
    }

    const existing = await prisma.address.findFirst({
      where: { id, userId: request.userId!, deletedAt: null },
    });
    if (!existing) throw errors.notFound('地址不存在');

    const updated = await prisma.address.update({
      where: { id },
      data: {
        recipient: body.name,
        phone: body.phone,
        province: body.province,
        city: body.city,
        district: body.district,
        detail: body.detail,
        postalCode: body.postalCode === undefined ? undefined : body.postalCode || null,
      },
    });
    return { data: addressDto(updated) };
  });

  app.delete('/addresses/:id', { preHandler: requireUser }, async (request, reply) => {
    const id = parseAddressId((request.params as { id: string }).id);
    const existing = await prisma.address.findFirst({
      where: { id, userId: request.userId!, deletedAt: null },
    });
    if (!existing) throw errors.notFound('地址不存在');
    await prisma.address.update({ where: { id }, data: { deletedAt: new Date(), isDefault: false } });
    return reply.status(204).send();
  });

  app.post('/addresses/:id/default', { preHandler: requireUser }, async (request) => {
    const id = parseAddressId((request.params as { id: string }).id);
    const existing = await prisma.address.findFirst({
      where: { id, userId: request.userId!, deletedAt: null },
    });
    if (!existing) throw errors.notFound('地址不存在');

    const updated = await prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId: request.userId!, deletedAt: null },
        data: { isDefault: false },
      });
      return tx.address.update({ where: { id }, data: { isDefault: true } });
    });
    return { data: addressDto(updated) };
  });
}
