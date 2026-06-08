import { useState } from 'react';
import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';

export default function CtaBand() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null); // 'ok' | 'err' | null

  const submit = (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!ok) { setStatus('err'); return; }
    setStatus('ok');
    setEmail('');
  };

  return (
    <section className="section ctaband" id="cta">
      <div className="container">
        <Reveal className="ctaband-card" variant="scale">
          <h2>{t.cta.title}</h2>
          <p>{t.cta.subtitle}</p>
          <form className="cta-form" onSubmit={submit} noValidate>
            <input
              type="email"
              placeholder={t.cta.placeholder}
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus(null); }}
              aria-label={t.cta.placeholder}
            />
            <button className="btn btn-lg" type="submit">
              {t.cta.button} <Icon name="arrow" size={18} />
            </button>
          </form>
          <div className={`cta-msg ${status === 'ok' ? 'ok' : status === 'err' ? 'err' : ''}`}>
            {status === 'ok' ? t.cta.success : status === 'err' ? t.cta.invalid : ''}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
