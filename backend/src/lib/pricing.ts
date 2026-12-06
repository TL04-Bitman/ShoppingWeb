export type DeliveryMethod = 'standard' | 'express';

export const SHIPPING_RULES: Record<DeliveryMethod, { fee: number; freeThreshold: number }> = {
  standard: { fee: 800, freeThreshold: 9900 },
  express: { fee: 1500, freeThreshold: 29900 },
};

export function calcShipping(method: DeliveryMethod, goodsTotalCents: number): number {
  const rule = SHIPPING_RULES[method];
  return goodsTotalCents >= rule.freeThreshold ? 0 : rule.fee;
}
