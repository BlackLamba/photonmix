import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';

function Card({ data, inverse }) {
  return (
    <div className={`how-card ${inverse ? 'inv' : ''}`}>
      <span className="how-tag">{data.tag}</span>
      <div className="how-flow">
        {data.title.split('→')[0]}
        <span className="ar"><Icon name="arrow" size={22} stroke={2.2} /></span>
        {data.title.split('→')[1]}
      </div>
      <p className="desc">{data.text}</p>
      <ol className="how-steps">
        {data.steps.map((s, i) => (
          <li key={i}><span className="num">{i + 1}</span><span>{s}</span></li>
        ))}
      </ol>
    </div>
  );
}

export default function HowItWorks() {
  const { t } = useI18n();
  return (
    <section className="section how" id="how">
      <div className="container">
        <Reveal className="shead">
          <span className="eyebrow">{t.how.eyebrow}</span>
          <h2 className="h2">{t.how.title}</h2>
          <p className="lead">{t.how.subtitle}</p>
        </Reveal>
        <div className="how-grid">
          <Reveal variant="left"><Card data={t.how.forward} /></Reveal>
          <Reveal variant="right" delay={120}><Card data={t.how.inverse} inverse /></Reveal>
        </div>
      </div>
    </section>
  );
}
