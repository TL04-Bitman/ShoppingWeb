export type Lang = 'zh' | 'en';

export interface LocaleText {
  zh: string;
  en: string;
}

export function localeFromHeader(acceptLanguage: string | undefined): Lang {
  if (!acceptLanguage) {
    return 'zh';
  }
  return acceptLanguage.toLowerCase().startsWith('en') ? 'en' : 'zh';
}

export function pickLocale(text: LocaleText | undefined, lang: Lang): string {
  if (!text) {
    return '';
  }
  return text[lang] || text.zh || text.en || '';
}

export function toLocaleText(zh: string, en: string): LocaleText {
  return { zh, en };
}
