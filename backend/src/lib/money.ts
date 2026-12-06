export function formatPrice(cents: number): string {
  const yuan = (cents / 100).toFixed(2);
  return `¥${yuan}`;
}

export function yuanToCents(yuan: number): number {
  return Math.round(yuan * 100);
}

export function centsToYuan(cents: number): number {
  return Math.round(cents) / 100;
}
