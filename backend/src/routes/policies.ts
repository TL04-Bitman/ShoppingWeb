import type { FastifyInstance } from 'fastify';

// 政策/FAQ 内容页当前由前端静态维护（src/data/policies.ts）。
// 后续若接入内容 CMS，再实现 GET /policies/:slug 返回完整结构化内容。
export function policyRoutes(app: FastifyInstance): void {
  app.get('/policies/:slug', async (_request, reply) => {
    return reply.status(501).send({
      error: {
        code: 'NOT_IMPLEMENTED',
        message: '政策内容由前端静态维护，后端暂未提供该接口',
      },
    });
  });
}
