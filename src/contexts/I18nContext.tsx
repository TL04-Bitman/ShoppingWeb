import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Lang, LocaleText } from '@/types';
import { lookupMessage } from '@/i18n/translations';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';
import {
  formatCount as formatCountValue,
  formatDate as formatDateValue,
  formatNumber as formatNumberValue,
  formatPrice as formatPriceValue,
} from '@/utils/format';

type Params = Record<string, string | number>;

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: string, params?: Params) => string;
  tx: (text: LocaleText) => string;
  formatPrice: (value: number) => string;
  formatNumber: (value: number) => string;
  formatCount: (value: number) => string;
  formatDate: (iso: string, withTime?: boolean) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function interpolate(template: string, params?: Params): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = readStorage<Lang>(STORAGE_KEYS.lang, 'zh');
    return stored === 'en' ? 'en' : 'zh';
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    writeStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((current) => (current === 'zh' ? 'en' : 'zh'));
  }, []);

  const t = useCallback(
    (key: string, params?: Params) => {
      const template = lookupMessage(key, lang) ?? key;
      return interpolate(template, params);
    },
    [lang],
  );

  const tx = useCallback((text: LocaleText) => text[lang], [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t,
      tx,
      formatPrice: (amount: number) => formatPriceValue(amount, lang),
      formatNumber: (amount: number) => formatNumberValue(amount, lang),
      formatCount: (amount: number) => formatCountValue(amount, lang),
      formatDate: (iso: string, withTime = false) => formatDateValue(iso, lang, withTime),
    }),
    [lang, setLang, toggleLang, t, tx],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return context;
}
