import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getPolicy, policies } from '@/data/policies';
import { useI18n } from '@/contexts/I18nContext';
import { usePageTitle, usePrefersReducedMotion } from '@/hooks/ui';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function PolicyPage() {
  const { slug } = useParams();
  const policy = getPolicy(slug);
  const { t, tx, formatDate } = useI18n();
  const location = useLocation();
  const reducedMotion = usePrefersReducedMotion();
  usePageTitle(policy ? tx(policy.title) : t('meta.notfound'));

  useEffect(() => {
    if (!location.hash) {
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    if (!target) {
      return;
    }
    const timer = window.setTimeout(() => {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash, reducedMotion]);

  if (!policy) {
    return <NotFoundPage />;
  }

  const related = policies.filter((item) => item.slug !== policy.slug);

  return (
    <div className="container page page--policy">
      <Breadcrumbs
        items={[
          { label: t('policies.breadcrumb') },
          { label: tx(policy.title) },
        ]}
      />

      <header className="policy-head">
        <p className="eyebrow">{t('policies.breadcrumb')}</p>
        <h1>{tx(policy.title)}</h1>
        <p className="policy-head__updated">
          {t('policies.updated', { date: formatDate(policy.updated) })}
        </p>
      </header>

      <div className="policy-layout">
        <aside className="policy-toc" aria-label={t('policies.toc')}>
          <h2>{t('policies.toc')}</h2>
          <ol>
            {policy.sections.map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {tx(section.heading)}
                </a>
              </li>
            ))}
          </ol>
          <div className="policy-toc__related">
            <h3>{t('policies.related')}</h3>
            {related.map((item) => (
              <Link key={item.slug} to={`/policies/${item.slug}`}>
                {t(`policies.${item.slug}`)}
                <Icon name="arrow-right" size={14} />
              </Link>
            ))}
          </div>
        </aside>

        <article className="policy-body card">
          <p className="policy-body__intro">{tx(policy.intro)}</p>
          {policy.sections.map((section) => (
            <section key={section.id} id={section.id} className="policy-section">
              <h2>{tx(section.heading)}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index}>{tx(paragraph)}</p>
              ))}
              {section.bullets ? (
                <ul>
                  {section.bullets.map((bullet, index) => (
                    <li key={index}>{tx(bullet)}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          <div className="policy-body__foot">
            <a href="#main-content">
              <Icon name="arrow-up" size={15} />
              {t('policies.backToTop')}
            </a>
            <Link to="/contact">{t('contact.title')}</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
