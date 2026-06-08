import { useI18n } from '../i18n/context';
import Reveal from './Reveal';
import CountUp from './CountUp';

export default function Metrics() {
  const { t } = useI18n();
  return (
    <section className="section metrics">
      <div className="container">
        <Reveal className="shead" variant="fade">
          <h2 className="h2">{t.metrics.title}</h2>
          <p className="lead">{t.metrics.subtitle}</p>
        </Reveal>
        <div className="metrics-grid">
          {t.metrics.items.map((m, i) => (
            <Reveal key={m.label} className="metric" delay={i * 90} variant="up">
              <div className="val"><CountUp value={m.value} /></div>
              <div className="lab">{m.label}</div>
              <div className="hint">{m.hint}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
