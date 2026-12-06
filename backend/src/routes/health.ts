import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';

export function healthRoutes(app: FastifyInstance): void {
  app.get('/health', async () => {
    let db = 'up';
    try {
      await prisma.$queryRawUnsafe('SELECT 1');
    } catch {
      db = 'down';
    }
    return {
      data: { status: 'ok', version: '1.0.0', db, redis: 'disabled' },
    };
  });
}
