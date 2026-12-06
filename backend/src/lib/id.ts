import { randomBytes, randomInt } from 'node:crypto';

export function generateOrderNo(): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const random = String(randomInt(100000, 1000000));
  return `HYG${yyyy}${mm}${dd}${random}`;
}

export function generateRequestId(): string {
  return `req_${randomBytes(9).toString('hex')}`;
}

export function generateToken(): string {
  return randomBytes(32).toString('hex');
}
