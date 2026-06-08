import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';

export default function Pricing() {
  const { t } = useI18n();
  const go = (e) => { e.preventDefault(); document.querySelector('#cta')?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <section className="section pricing" id="pricing">
      <div className="container">
        <Reveal className="shead">
          <span className="eyebrow">{t.pricing.eyebrow}</span>
          <h2 className="h2">{t.pricing.title}</h2>
          <p className="lead">{t.pricing.subtitle}</p>
        </Reveal>
        <div className="price-grid two">
          {t.pricing.plans.map((p, i) => {
            const pop = i === 0;
            const isEnt = i === t.pricing.plans.length - 1;
            return (
              <Reveal key={p.name} className={`plan ${pop ? 'pop' : ''}`} delay={i * 120} variant="up">
                {pop && <span className="plan-pop-tag">{t.pricing.popular}</span>}
                <h3>{p.name}</h3>
                <div className="price">
                  {p.price}
                  {!isEnt && <small>{t.pricing.perMonth}</small>}
                </div>
                {p.priceNote && <div className="price-note">{p.priceNote}</div>}
                <p className="pdesc">{p.desc}</p>
                <ul>
                  {p.features.map((f) => (
                    <li key={f}><Icon name="check" size={18} stroke={2.4} /> {f}</li>
                  ))}
                </ul>
                <a
                  className={`btn ${pop ? 'btn-primary' : 'btn-ghost'}`}
                  href="#cta" onClick={go}
                >
                  {isEnt ? t.pricing.ctaEnterprise : t.pricing.cta}
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
