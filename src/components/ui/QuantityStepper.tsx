import { useEffect, useState } from 'react';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  disabled = false,
}: QuantityStepperProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = () => {
    const parsed = Number.parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const next = Math.max(min, Math.min(max, parsed));
    setDraft(String(next));
    if (next !== value) {
      onChange(next);
    }
  };

  return (
    <div className={`stepper stepper--${size}${disabled ? ' is-disabled' : ''}`}>
      <button
        type="button"
        className="stepper__button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={t('common.minus')}
      >
        <Icon name="minus" size={size === 'sm' ? 12 : 14} />
      </button>
      <input
        className="stepper__input"
        value={draft}
        onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, ''))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          }
        }}
        inputMode="numeric"
        aria-label={t('common.quantity')}
        disabled={disabled}
      />
      <button
        type="button"
        className="stepper__button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label={t('common.plus')}
      >
        <Icon name="plus" size={size === 'sm' ? 12 : 14} />
      </button>
    </div>
  );
}
