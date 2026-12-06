export type DeliveryMethod = 'standard' | 'express';

export const SHIPPING_RULES: Record<DeliveryMethod, { fee: number; freeThreshold: number }> = {
  standard: { fee: 8, freeThreshold: 99 },
  express: { fee: 15, freeThreshold: 299 },
};

export function calcShipping(method: DeliveryMethod, goodsTotal: number): number {
  const rule = SHIPPING_RULES[method];
  return goodsTotal >= rule.freeThreshold ? 0 : rule.fee;
}

export function shippingHintKey(method: DeliveryMethod): string {
  return method === 'standard' ? 'shipping.standardHint' : 'shipping.expressHint';
}
