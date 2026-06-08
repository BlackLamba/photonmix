import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';

export default function Industries() {
  const { t } = useI18n();
  return (
    <section className="section audience" id="industries">
      <div className="container">
        <Reveal className="shead">
          <span className="eyebrow">{t.industries.eyebrow}</span>
          <h2 className="h2">{t.industries.title}</h2>
          {t.industries.subtitle && <p className="lead">{t.industries.subtitle}</p>}
        </Reveal>
        <div className="aud-grid">
          {t.industries.items.map((it, i) => (
            <Reveal key={it.title} className="aud-card" delay={i * 120}>
              <div className="aud-glow" />
              <div className="aud-ic"><Icon name={it.icon} size={26} stroke={2} /></div>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
              {it.points && (
                <ul className="aud-points">
                  {it.points.map((p) => (
                    <li key={p}><Icon name="check" size={16} stroke={2.6} /> {p}</li>
                  ))}
                </ul>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
