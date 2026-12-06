import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';

export function ServiceStrip() {
  const { t } = useI18n();
  const items = [
    { icon: 'shield' as const, title: t('home.serviceAuth'), desc: t('home.serviceAuthDesc') },
    { icon: 'truck' as const, title: t('home.serviceDelivery'), desc: t('home.serviceDeliveryDesc') },
    { icon: 'refresh' as const, title: t('home.serviceReturns'), desc: t('home.serviceReturnsDesc') },
    { icon: 'headset' as const, title: t('home.serviceSupport'), desc: t('home.serviceSupportDesc') },
  ];
  return (
    <section className="service-strip container" aria-label={t('detail.serviceTitle')}>
      <ul>
        {items.map((item) => (
          <li key={item.title}>
            <span className="service-strip__icon" aria-hidden="true">
              <Icon name={item.icon} size={22} />
            </span>
            <div>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
