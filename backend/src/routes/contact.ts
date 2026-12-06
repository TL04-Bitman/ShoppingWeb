import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { errors } from '../lib/errors';
import { parse } from '../lib/validate';
import { optionalUser } from '../lib/auth';

const PHONE_RE = /^1[3-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactSchema = z.object({
  name: z.string().min(1).max(30),
  contact: z.string().min(3).max(120),
  topic: z.enum(['order', 'delivery', 'return', 'invoice', 'other']).default('other'),
  message: z.string().min(10, '留言至少 10 个字').max(500, '留言最多 500 个字'),
});

export function contactRoutes(app: FastifyInstance): void {
  app.post('/contact-messages', async (request, reply) => {
    const body = parse(contactSchema, request.body);
    const normalized = body.contact.trim();
    const validContact = PHONE_RE.test(normalized) || EMAIL_RE.test(normalized);
    if (!validContact) {
      throw errors.validation([{ field: 'contact', message: '请输入有效的手机号或邮箱' }]);
    }

    const userId = optionalUser(request);
    const created = await prisma.contactMessage.create({
      data: {
        userId,
        name: body.name,
        contact: normalized,
        topic: body.topic,
        message: body.message,
      },
    });

    return reply.status(201).send({ data: { id: `msg_${created.id}`, createdAt: created.createdAt.toISOString() } });
  });
}
