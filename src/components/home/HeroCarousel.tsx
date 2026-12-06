import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { banners } from '@/data/banners';
import type { Banner } from '@/types';
import { useI18n } from '@/contexts/I18nContext';
import { usePrefersReducedMotion } from '@/hooks/ui';
import { Icon } from '@/components/ui/Icon';

function HeroVisual({ banner }: { banner: Banner }) {
  const { t, tx } = useI18n();
  return (
    <div className={`hero-visual hero-visual--${banner.theme}`} aria-hidden="true">
      <span className="hero-visual__ring" />
      <span className="hero-visual__glow" />
      <span className="hero-visual__icon">
        <Icon name={banner.icon} size={104} strokeWidth={1.05} />
      </span>
      <ul className="hero-visual__chips">
        {banner.chips.map((chip) => (
          <li key={chip.en}>{tx(chip)}</li>
        ))}
      </ul>
      <span className="hero-visual__caption">
        {t('brand.name')} · {t('brand.english')}
      </span>
    </div>
  );
}

export function HeroCarousel() {
  const { t, tx } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % banners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  const goTo = (next: number) => setIndex((next + banners.length) % banners.length);

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label={t('home.bannerLabel')}
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goTo(index - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          goTo(index + 1);
        }
      }}
    >
      <div className="hero-carousel__viewport">
        {banners.map((banner, slideIndex) => {
          const active = slideIndex === index;
          return (
            <article
              className={`hero-slide hero-slide--${banner.theme}${active ? ' is-active' : ''}`}
              key={banner.id}
              aria-hidden={!active}
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} / ${banners.length}`}
            >
              <div className="hero-slide__content">
                <p className="hero-slide__eyebrow">{tx(banner.eyebrow)}</p>
                <h2 className="hero-slide__title">{tx(banner.title)}</h2>
                <p className="hero-slide__subtitle">{tx(banner.subtitle)}</p>
                <div className="hero-slide__actions">
                  <Link className="btn btn--primary" to={banner.to} tabIndex={active ? 0 : -1}>
                    {tx(banner.cta)}
                    <Icon name="arrow-right" size={16} />
                  </Link>
                  <span className="hero-slide__aside">{tx(banner.chips[0])}</span>
                </div>
              </div>
              <HeroVisual banner={banner} />
            </article>
          );
        })}
      </div>

      <div className="hero-carousel__controls">
        <div className="hero-carousel__dots" role="group" aria-label={t('home.bannerLabel')}>
          {banners.map((banner, dotIndex) => (
            <button
              key={banner.id}
              type="button"
              className={dotIndex === index ? 'is-active' : undefined}
              aria-current={dotIndex === index ? 'true' : undefined}
              aria-label={t('home.goToSlide', { index: dotIndex + 1 })}
              onClick={() => goTo(dotIndex)}
            />
          ))}
        </div>
        <span className="hero-carousel__count">
          {t('home.slide', { current: index + 1, total: banners.length })}
        </span>
        <div className="hero-carousel__arrows">
          <button type="button" aria-label={t('home.prev')} onClick={() => goTo(index - 1)}>
            <Icon name="chevron-left" size={18} />
          </button>
          <button type="button" aria-label={t('home.next')} onClick={() => goTo(index + 1)}>
            <Icon name="chevron-right" size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
