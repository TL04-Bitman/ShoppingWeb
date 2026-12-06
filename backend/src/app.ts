import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { z } from 'zod';
import { env } from './config/env';
import { AppError } from './lib/errors';
import { generateRequestId } from './lib/id';
import { registerRoutes } from './routes';
import { healthRoutes } from './routes/health';

export function buildApp(): FastifyInstance {
  const app = Fastify({
    logger: { level: env.logLevel },
  });

  app.register(cors, {
    origin: env.webOrigin,
    credentials: true,
  });

  app.addHook('onRequest', async (request) => {
    request.id = generateRequestId();
  });

  app.setErrorHandler((error, request, reply) => {
    const err = error as any;

    if (error instanceof AppError) {
      const body: any = {
        error: { code: error.code, message: error.message, requestId: request.id },
      };
      if (error.details && error.details.length > 0) body.error.details = error.details;
      if (error.retryAfter !== undefined) body.error.retryAfter = error.retryAfter;
      return reply.status(error.statusCode).send(body);
    }

    if (error instanceof z.ZodError) {
      return reply.status(422).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: '请求参数不合法',
          details: error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
          })),
          requestId: request.id,
        },
      });
    }

    if (err.statusCode && err.statusCode < 500) {
      return reply.status(err.statusCode).send({
        error: { code: 'BAD_REQUEST', message: err.message, requestId: request.id },
      });
    }

    request.log.error(error);
    return reply.status(500).send({
      error: { code: 'INTERNAL_ERROR', message: '服务器内部错误', requestId: request.id },
    });
  });

  app.register(healthRoutes);
  registerRoutes(app);

  return app;
}
