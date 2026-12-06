import type { FastifyInstance } from 'fastify';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { env } from '../config/env';
import { errors } from '../lib/errors';
import { parse } from '../lib/validate';
import { requireUser, signAccessToken } from '../lib/auth';
import {
  generateCode,
  hashCode,
  verifyCode,
  normalizeTarget,
  sendCodeByChannel,
  type CodeChannel,
} from '../lib/passwordless';
import { userDto } from '../lib/serializers';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^1[3-9]\d{9}$/;

const sendCodeSchema = z.object({
  target: z.string().min(3).max(120),
  channel: z.enum(['email', 'sms']),
});

const loginSchema = z.object({
  target: z.string().min(3).max(120),
  channel: z.enum(['email', 'sms']),
  code: z.string().length(6),
});

function validateTarget(target: string, channel: CodeChannel): string {
  const normalized = normalizeTarget(target);
  const valid = channel === 'email' ? EMAIL_RE.test(normalized) : PHONE_RE.test(normalized);
  if (!valid) {
    throw errors.validation([
      { field: 'target', message: channel === 'email' ? '请输入有效的邮箱' : '请输入有效的 11 位手机号' },
    ]);
  }
  return normalized;
}

function signRefreshToken(userId: number): string {
  return jwt.sign({}, env.jwtSecret, {
    subject: String(userId),
    audience: 'refresh',
    expiresIn: '30d',
  });
}

async function loadUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { addresses: { where: { deletedAt: null }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }] } },
  });
  if (!user) throw errors.unauthorized();
  return userDto(user, user.addresses);
}

export function authRoutes(app: FastifyInstance): void {
  app.post('/auth/codes', async (request, reply) => {
    const body = parse(sendCodeSchema, request.body);
    const target = validateTarget(body.target, body.channel);

    const recent = await prisma.verificationCode.findFirst({
      where: {
        target,
        channel: body.channel,
        purpose: 'login',
        consumedAt: null,
        createdAt: { gt: new Date(Date.now() - env.codeResendSeconds * 1000) },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (recent) {
      const retryAfter = Math.max(
        1,
        env.codeResendSeconds - Math.floor((Date.now() - recent.createdAt.getTime()) / 1000),
      );
      return reply
        .status(429)
        .send({
          error: {
            code: 'RATE_LIMITED',
            message: `发送过于频繁，请 ${retryAfter} 秒后重试`,
            retryAfter,
            requestId: request.id,
          },
        });
    }

    const code = generateCode();
    await prisma.verificationCode.create({
      data: {
        target,
        channel: body.channel,
        purpose: 'login',
        codeHash: hashCode(code),
        expiresAt: new Date(Date.now() + env.codeTtlSeconds * 1000),
      },
    });

    // 短信/邮件发送模块留白：provider=console 打印到日志，等待后续接入真实供应商。
    await sendCodeByChannel(target, body.channel, code);

    const data: Record<string, unknown> = {
      expiresIn: env.codeTtlSeconds,
      resendAfter: env.codeResendSeconds,
    };
    if (!env.isProduction) {
      data.devCode = code;
    }
    return reply.send({ data });
  });

  app.post('/auth/sessions', async (request, reply) => {
    const body = parse(loginSchema, request.body);
    const target = validateTarget(body.target, body.channel);

    const code = await prisma.verificationCode.findFirst({
      where: {
        target,
        channel: body.channel,
        purpose: 'login',
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!code) {
      throw errors.codeInvalid();
    }
    if (code.attemptCount >= 5) {
      throw errors.rateLimited('验证码尝试次数过多，请重新获取', undefined);
    }
    if (!verifyCode(body.code, code.codeHash)) {
      const attempts = code.attemptCount + 1;
      await prisma.verificationCode.update({
        where: { id: code.id },
        data: { attemptCount: attempts, consumedAt: attempts >= 5 ? new Date() : null },
      });
      if (attempts >= 5) {
        throw errors.rateLimited('验证码错误次数过多，请重新获取', undefined);
      }
      throw errors.codeInvalid('验证码错误');
    }

    await prisma.verificationCode.update({
      where: { id: code.id },
      data: { consumedAt: new Date() },
    });

    const user = await prisma.user.upsert({
      where: body.channel === 'email' ? { email: target } : { phone: target },
      update: { lastLoginAt: new Date() },
      create: {
        email: body.channel === 'email' ? target : null,
        phone: body.channel === 'sms' ? target : null,
        displayName: body.channel === 'email' ? target.split('@')[0] : target.slice(-4),
        lastLoginAt: new Date(),
      },
    });

    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);
    const me = await loadUser(user.id);

    return reply.send({
      data: { accessToken, refreshToken, expiresIn: 900, user: me },
    });
  });

  app.post('/auth/refresh', async (request, reply) => {
    const body = parse(z.object({ refreshToken: z.string().min(10) }), request.body);
    let userId: number;
    try {
      const payload = jwt.verify(body.refreshToken, env.jwtSecret, {
        audience: 'refresh',
      }) as jwt.JwtPayload;
      if (!payload.sub) throw new Error('no sub');
      userId = Number(payload.sub);
    } catch {
      throw errors.unauthorized('登录已过期，请重新登录');
    }
    const me = await loadUser(userId);
    return reply.send({
      data: {
        accessToken: signAccessToken(userId),
        refreshToken: signRefreshToken(userId),
        expiresIn: 900,
        user: me,
      },
    });
  });

  app.post('/auth/logout', { preHandler: requireUser }, async (_request, reply) => {
    // 无状态会话：前端丢弃 token 即完成登出。
    return reply.status(204).send();
  });
}
