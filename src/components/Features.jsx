import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';

export default function Features() {
  const { t } = useI18n();
  return (
    <section className="section" id="features">
      <div className="container">
        <Reveal className="shead">
          <span className="eyebrow">{t.features.eyebrow}</span>
          <h2 className="h2">{t.features.title}</h2>
          <p className="lead">{t.features.subtitle}</p>
        </Reveal>
        <div className="feat-grid">
          {t.features.items.map((f, i) => (
            <Reveal key={f.title} className="feat" delay={(i % 3) * 90} variant="scale">
              <div className="ic"><Icon name={f.icon} size={24} /></div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
