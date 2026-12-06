export const STORAGE_KEYS = {
  lang: 'hyg.lang.v1',
  cart: 'hyg.cart.v1',
  auth: 'hyg.auth.v1',
  orders: 'hyg.orders.v1',
  messages: 'hyg.messages.v1',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable (private mode / quota). The app keeps working in memory.
  }
}

export function createId(prefix = ''): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}${Date.now().toString(36)}${random}`;
}
