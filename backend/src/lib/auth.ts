import jwt from 'jsonwebtoken';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env';
import { errors } from './errors';

declare module 'fastify' {
  interface FastifyRequest {
    userId?: number;
  }
}

export function signAccessToken(userId: number): string {
  return jwt.sign({}, env.jwtSecret, {
    subject: String(userId),
    expiresIn: env.accessTokenTtl as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): number {
  const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
  if (!payload.sub) {
    throw errors.unauthorized();
  }
  return Number(payload.sub);
}

export async function requireUser(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const header = request.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw errors.unauthorized();
  }
  try {
    request.userId = verifyAccessToken(header.slice(7));
  } catch {
    throw errors.unauthorized();
  }
}

export function optionalUser(request: FastifyRequest): number | undefined {
  const header = request.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return undefined;
  }
  try {
    return verifyAccessToken(header.slice(7));
  } catch {
    return undefined;
  }
}
