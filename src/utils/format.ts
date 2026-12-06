import type { Lang } from '@/types';

export function localeOf(lang: Lang): string {
  return lang === 'zh' ? 'zh-CN' : 'en-US';
}

export function formatPrice(value: number, lang: Lang): string {
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  const formatter = new Intl.NumberFormat(localeOf(lang), {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  });
  return `¥${formatter.format(value)}`;
}

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(localeOf(lang)).format(value);
}

export function formatCount(value: number, lang: Lang): string {
  if (value < 1000) {
    return formatNumber(value, lang);
  }
  return new Intl.NumberFormat(localeOf(lang), {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(iso: string, lang: Lang, withTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat(localeOf(lang), {
    year: 'numeric',
    month: lang === 'zh' ? '2-digit' : 'short',
    day: '2-digit',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}),
  }).format(date);
}

export function maskAccount(account: string, type: 'email' | 'phone'): string {
  if (type === 'phone') {
    return account.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
  }
  const [name, domain] = account.split('@');
  if (!domain) {
    return account;
  }
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}***@${domain}`;
}

export function maskName(account: string, type: 'email' | 'phone'): string {
  if (type === 'email') {
    return account.split('@')[0].slice(0, 12);
  }
  return maskAccount(account, type);
}
