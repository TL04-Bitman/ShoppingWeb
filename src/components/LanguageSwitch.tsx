import { useI18n } from '@/contexts/I18nContext';

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`lang-switch${className ? ` ${className}` : ''}`} role="group" aria-label={t('common.language')}>
      <button
        type="button"
        className={lang === 'zh' ? 'is-active' : undefined}
        aria-pressed={lang === 'zh'}
        onClick={() => setLang('zh')}
      >
        中文
      </button>
      <span className="lang-switch__divider" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className={lang === 'en' ? 'is-active' : undefined}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
    </div>
  );
}
