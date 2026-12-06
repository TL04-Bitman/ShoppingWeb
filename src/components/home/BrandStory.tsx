import { Link } from 'react-router-dom';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';

export function BrandStory() {
  const { t } = useI18n();
  return (
    <section className="brand-story container">
      <div className="brand-story__visual" aria-hidden="true">
        <div className="brand-story__panel">
          <span className="brand-story__monogram">好</span>
          <div className="brand-story__stats">
            <div>
              <strong>8</strong>
              <span>{t('about.statCategories')}</span>
            </div>
            <div>
              <strong>7</strong>
              <span>{t('about.statReturns')}</span>
            </div>
            <div>
              <strong>9–21</strong>
              <span>{t('about.statSupport')}</span>
            </div>
          </div>
          <div className="brand-story__marks">
            <span>
              <Icon name="leaf" size={18} />
            </span>
            <span>
              <Icon name="shield" size={18} />
            </span>
            <span>
              <Icon name="headset" size={18} />
            </span>
          </div>
        </div>
        <span className="brand-story__orb brand-story__orb--one" />
        <span className="brand-story__orb brand-story__orb--two" />
      </div>

      <div className="brand-story__content">
        <p className="eyebrow">{t('home.storyEyebrow')}</p>
        <h2>{t('home.storyTitle')}</h2>
        <p className="brand-story__body">{t('home.storyBody')}</p>
        <ul className="brand-story__points">
          <li>
            <Icon name="check" size={16} />
            {t('about.selection1Title')}
          </li>
          <li>
            <Icon name="check" size={16} />
            {t('about.selection2Title')}
          </li>
          <li>
            <Icon name="check" size={16} />
            {t('about.selection3Title')}
          </li>
        </ul>
        <Link className="btn btn--outline" to="/about">
          {t('home.storyCta')}
          <Icon name="arrow-right" size={16} />
        </Link>
      </div>
    </section>
  );
}
