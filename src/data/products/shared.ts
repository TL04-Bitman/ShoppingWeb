import type { LocaleText, SpecRow, VariantGroup } from '@/types';

export type OptionSeed = [id: string, zh: string, en: string];

export function group(id: string, label: LocaleText, options: OptionSeed[]): VariantGroup {
  return {
    id,
    label,
    options: options.map(([optionId, zh, en]) => ({ id: optionId, label: { zh, en } })),
  };
}

export function spec(
  labelZh: string,
  labelEn: string,
  valueZh: string,
  valueEn: string,
): SpecRow {
  return { label: { zh: labelZh, en: labelEn }, value: { zh: valueZh, en: valueEn } };
}
