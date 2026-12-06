import { useEffect, useState } from 'react';
import { useI18n } from '@/contexts/I18nContext';
import { usePrefersReducedMotion } from '@/hooks/ui';
import { Icon } from '@/components/ui/Icon';

export function BackToTop() {
  const { t } = useI18n();
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      className="back-to-top"
      aria-label={t('common.backToTop')}
      title={t('common.backToTop')}
      onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
    >
      <Icon name="arrow-up" size={20} />
    </button>
  );
}
