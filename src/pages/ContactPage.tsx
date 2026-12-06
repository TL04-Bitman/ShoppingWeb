import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { ContactMessage } from '@/types';
import { contactTopics, faqs } from '@/data/faq';
import { useI18n } from '@/contexts/I18nContext';
import { useToast } from '@/contexts/ToastContext';
import { usePageTitle, usePrefersReducedMotion } from '@/hooks/ui';
import { createId, readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';

interface ContactErrors {
  name?: string;
  contact?: string;
  topic?: string;
  message?: string;
}

export function ContactPage() {
  const { t, tx } = useI18n();
  const { showToast } = useToast();
  const location = useLocation();
  const reducedMotion = usePrefersReducedMotion();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);
  usePageTitle(t('meta.contact'));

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

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: ContactErrors = {};
    if (!name.trim()) {
      next.name = t('contact.required', { field: t('contact.name') });
    }
    const contactValue = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
    const isPhone = /^1[3-9]\d{9}$/.test(contactValue);
    if (!isEmail && !isPhone) {
      next.contact = t('contact.invalidContact');
    }
    if (!topic) {
      next.topic = t('contact.required', { field: t('contact.topic') });
    }
    if (message.trim().length < 10) {
      next.message = t('contact.messageShort');
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      return;
    }
    const stored = readStorage<ContactMessage[]>(STORAGE_KEYS.messages, []);
    const record: ContactMessage = {
      id: createId('msg-'),
      name: name.trim(),
      contact: contactValue,
      topic,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.messages, [record, ...stored].slice(0, 50));
    setSubmitted(true);
    setName('');
    setContact('');
    setTopic('');
    setMessage('');
    showToast(t('contact.success'), 'success');
  };

  const steps = [
    { title: t('contact.step1'), desc: t('contact.step1Desc') },
    { title: t('contact.step2'), desc: t('contact.step2Desc') },
    { title: t('contact.step3'), desc: t('contact.step3Desc') },
    { title: t('contact.step4'), desc: t('contact.step4Desc') },
  ];

  const contactCards = [
    { icon: 'phone' as const, label: t('contact.phone'), value: t('contact.phoneValue') },
    { icon: 'mail' as const, label: t('contact.email'), value: t('contact.emailValue') },
    { icon: 'clock' as const, label: t('contact.hours'), value: t('contact.hoursValue') },
  ];

  return (
    <div className="container page page--contact">
      <Breadcrumbs items={[{ label: t('meta.contact') }]} />

      <section className="contact-hero">
        <div>
          <p className="eyebrow">{t('nav.contact')}</p>
          <h1>{t('contact.title')}</h1>
          <p className="contact-hero__desc">{t('contact.subtitle')}</p>
        </div>
        <div className="contact-cards">
          {contactCards.map((card) => (
            <div className="contact-card" key={card.label}>
              <span aria-hidden="true">
                <Icon name={card.icon} size={20} />
              </span>
              <div>
                <small>{card.label}</small>
                <strong>{card.value}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="contact-layout">
        <section className="contact-form card" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title">{t('contact.formTitle')}</h2>
          <p>{t('contact.formDesc')}</p>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <label className={`field${errors.name ? ' has-error' : ''}`}>
                <span className="field__label">{t('contact.name')}</span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t('contact.namePlaceholder')}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name ? <span className="field__error">{errors.name}</span> : null}
              </label>
              <label className={`field${errors.contact ? ' has-error' : ''}`}>
                <span className="field__label">{t('contact.contact')}</span>
                <input
                  type="text"
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  placeholder={t('contact.contactPlaceholder')}
                  aria-invalid={Boolean(errors.contact)}
                />
                {errors.contact ? <span className="field__error">{errors.contact}</span> : null}
              </label>
            </div>

            <label className={`field${errors.topic ? ' has-error' : ''}`}>
              <span className="field__label">{t('contact.topic')}</span>
              <select
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                aria-invalid={Boolean(errors.topic)}
              >
                <option value="">{t('contact.topicPlaceholder')}</option>
                {contactTopics.map((item) => (
                  <option key={item.id} value={item.id}>
                    {tx(item.label)}
                  </option>
                ))}
              </select>
              {errors.topic ? <span className="field__error">{errors.topic}</span> : null}
            </label>

            <label className={`field${errors.message ? ' has-error' : ''}`}>
              <span className="field__label">{t('contact.message')}</span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={t('contact.messagePlaceholder')}
                rows={5}
                maxLength={500}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message ? <span className="field__error">{errors.message}</span> : null}
            </label>

            {submitted ? (
              <p className="form-success" role="status">
                <Icon name="check" size={16} />
                {t('contact.success')}
              </p>
            ) : null}

            <button type="submit" className="btn btn--primary btn--lg">
              {t('contact.submit')}
            </button>
          </form>
        </section>

        <aside className="contact-side">
          <section className="card contact-steps" aria-labelledby="contact-steps-title">
            <h2 id="contact-steps-title">{t('contact.aftersalesTitle')}</h2>
            <ol>
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p id="aftersales" className="form-hint">
              {t('contact.aftersalesNote')}
            </p>
            <Link className="link-arrow" to="/policies/aftersales">
              {t('contact.policyLink')}
              <Icon name="arrow-right" size={15} />
            </Link>
          </section>
          <p className="contact-demo">
            <Icon name="info" size={14} />
            {t('contact.demoNote')}
          </p>
        </aside>
      </div>

      <section id="faq" className="contact-faq">
        <SectionHeader title={t('contact.faqTitle')} subtitle={t('contact.faqDesc')} />
        <div className="faq-list">
          {faqs.map((item) => (
            <details className="faq-item" key={item.question.en}>
              <summary>
                <span>{tx(item.question)}</span>
                <Icon name="plus" size={16} />
              </summary>
              <p>{tx(item.answer)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
