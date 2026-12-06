import type { FastifyInstance } from 'fastify';
import { catalogRoutes } from './catalog';
import { authRoutes } from './auth';
import { meRoutes } from './me';
import { cartRoutes } from './cart';
import { orderRoutes } from './orders';
import { contactRoutes } from './contact';
import { policyRoutes } from './policies';

export function registerRoutes(app: FastifyInstance): void {
  app.register(catalogRoutes, { prefix: '/api/v1' });
  app.register(authRoutes, { prefix: '/api/v1' });
  app.register(meRoutes, { prefix: '/api/v1' });
  app.register(cartRoutes, { prefix: '/api/v1' });
  app.register(orderRoutes, { prefix: '/api/v1' });
  app.register(contactRoutes, { prefix: '/api/v1' });
  app.register(policyRoutes, { prefix: '/api/v1' });
}
