import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env';

export type CodeChannel = 'email' | 'sms';

export function generateCode(): string {
  return String(randomInt(0, 1000000)).padStart(6, '0');
}

export function hashCode(code: string): string {
  return createHmac('sha256', env.codePepper).update(code).digest('hex');
}

export function verifyCode(code: string, hash: string): boolean {
  const candidate = Buffer.from(hashCode(code), 'utf8');
  const expected = Buffer.from(hash, 'utf8');
  if (candidate.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(candidate, expected);
}

export function normalizeTarget(target: string): string {
  return target.trim().toLowerCase();
}

/**
 * 短信 / 邮件发送模块占位（留白）。
 *
 * 等待后续提供真实供应商实现方法，届时在此接入：
 *  - SMS: aliyun / tencent cloud / 其它
 *  - Email: SES / SMTP
 *
 * 当前 provider=console 时仅把验证码打印到日志，便于本地联调；
 * 生产环境（NODE_ENV=production）绝不允许输出明文验证码。
 */
export async function sendCodeByChannel(
  target: string,
  channel: CodeChannel,
  code: string,
): Promise<void> {
  const provider = channel === 'email' ? env.emailProvider : env.smsProvider;

  if (provider === 'console') {
    if (env.isProduction) {
      // 生产环境占位：直接返回，不打印明文验证码。
      return;
    }
    console.log(`[auth:code][${channel}] target=${target} code=${code}`);
    return;
  }

  // TODO(后续接入真实供应商): 在此实现短信/邮件发送，失败抛出 PROVIDER_ERROR。
  throw new Error(`Provider "${provider}" for ${channel} is not implemented yet.`);
}
