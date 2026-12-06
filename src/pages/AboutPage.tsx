import { Link } from 'react-router-dom';
import { useI18n } from '@/contexts/I18nContext';
import { usePageTitle } from '@/hooks/ui';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';

export function AboutPage() {
  const { t } = useI18n();
  usePageTitle(t('meta.about'));

  const stats = [
    { label: t('about.statCategories'), value: t('about.statCategoriesValue') },
    { label: t('about.statReturns'), value: t('about.statReturnsValue') },
    { label: t('about.statSupport'), value: t('about.statSupportValue') },
    { label: t('about.statSince'), value: t('about.statSinceValue') },
  ];

  const selection = [
    { icon: 'leaf' as const, title: t('about.selection1Title'), desc: t('about.selection1Desc') },
    { icon: 'info' as const, title: t('about.selection2Title'), desc: t('about.selection2Desc') },
    { icon: 'credit-card' as const, title: t('about.selection3Title'), desc: t('about.selection3Desc') },
  ];

  const quality = [
    { title: t('about.quality1'), desc: t('about.quality1Desc') },
    { title: t('about.quality2'), desc: t('about.quality2Desc') },
    { title: t('about.quality3'), desc: t('about.quality3Desc') },
    { title: t('about.quality4'), desc: t('about.quality4Desc') },
  ];

  const services = [
    { icon: 'shield' as const, title: t('about.service1Title'), desc: t('about.service1Desc') },
    { icon: 'credit-card' as const, title: t('about.service2Title'), desc: t('about.service2Desc') },
    { icon: 'headset' as const, title: t('about.service3Title'), desc: t('about.service3Desc') },
  ];

  return (
    <div className="container page page--about">
      <Breadcrumbs items={[{ label: t('meta.about') }]} />

      <section className="about-hero">
        <div className="about-hero__copy">
          <p className="eyebrow">{t('about.eyebrow')}</p>
          <h1>{t('about.title')}</h1>
          <p className="about-hero__desc">{t('about.desc')}</p>
          <div className="about-hero__actions">
            <Link className="btn btn--primary" to="/search">
              {t('about.ctaShop')}
              <Icon name="arrow-right" size={16} />
            </Link>
            <Link className="btn btn--ghost" to="/contact">
              {t('about.ctaContact')}
            </Link>
          </div>
        </div>
        <div className="about-hero__visual" aria-hidden="true">
          <span className="about-hero__monogram">好</span>
          <p className="about-hero__brand">
            {t('brand.english')}
            <span>{t('brand.tagline')}</span>
          </p>
          <ul className="about-stats">
            {stats.map((stat) => (
              <li key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-section">
        <div className="about-section__head">
          <span>01</span>
          <h2>{t('about.originTitle')}</h2>
        </div>
        <div className="about-section__body">
          <p>{t('about.originP1')}</p>
          <p>{t('about.originP2')}</p>
        </div>
      </section>

      <section className="about-section">
        <div className="about-section__head">
          <span>02</span>
          <h2>{t('about.selectionTitle')}</h2>
        </div>
        <p className="about-section__lead">{t('about.selectionDesc')}</p>
        <div className="about-cards">
          {selection.map((item) => (
            <div className="about-card" key={item.title}>
              <span className="about-card__icon" aria-hidden="true">
                <Icon name={item.icon} size={22} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="about-section__head">
          <span>03</span>
          <h2>{t('about.qualityTitle')}</h2>
        </div>
        <p className="about-section__lead">{t('about.qualityDesc')}</p>
        <ol className="quality-steps">
          {quality.map((step, index) => (
            <li key={step.title}>
              <span className="quality-steps__number">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="about-section">
        <div className="about-section__head">
          <span>04</span>
          <h2>{t('about.serviceTitle')}</h2>
        </div>
        <div className="about-cards">
          {services.map((item) => (
            <div className="about-card" key={item.title}>
              <span className="about-card__icon" aria-hidden="true">
                <Icon name={item.icon} size={22} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-team">
        <div>
          <p className="eyebrow">05</p>
          <h2>{t('about.teamTitle')}</h2>
          <p>{t('about.teamDesc')}</p>
          <p className="about-note">{t('about.teamNote')}</p>
        </div>
        <div className="about-team__marks" aria-hidden="true">
          <span>
            <Icon name="leaf" size={26} />
          </span>
          <span>
            <Icon name="home" size={26} />
          </span>
          <span>
            <Icon name="headset" size={26} />
          </span>
        </div>
      </section>

      <section className="about-cta">
        <h2>{t('about.ctaTitle')}</h2>
        <p>{t('about.ctaDesc')}</p>
        <Link className="btn btn--primary" to="/search">
          {t('about.ctaButton')}
          <Icon name="arrow-right" size={16} />
        </Link>
      </section>
    </div>
  );
}
