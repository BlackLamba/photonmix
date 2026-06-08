import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';

export default function Hero() {
  const { t } = useI18n();

  const bars = [
    { k: t.demo.viscosity, v: '420 ' + t.demo.units.visc, pct: 38 },
    { k: t.demo.strength, v: '64 ' + t.demo.units.str, pct: 72 },
    { k: t.demo.modulus, v: '2.8 ' + t.demo.units.mod, pct: 62 },
    { k: t.demo.hardness, v: '82 ' + t.demo.units.hard, pct: 84 },
  ];

  const go = (e, href) => { e.preventDefault(); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <Reveal variant="left">
          <span className="eyebrow"><Icon name="bolt" size={14} stroke={2.2} /> {t.hero.badge}</span>
          <h1 style={{ marginTop: 18 }}>
            {t.hero.titlePre}
            <span className="grad-word">{t.hero.titleAccent}</span>
            {t.hero.titlePost}
          </h1>
          <p className="lead">{t.hero.subtitle}</p>
          <div className="hero-actions">
            <a className="btn btn-primary btn-lg btn-glow" href="#cta" onClick={(e) => go(e, '#cta')}>
              {t.hero.ctaPrimary} <Icon name="arrow" size={18} />
            </a>
            <a className="btn btn-ghost btn-lg" href="#demo" onClick={(e) => go(e, '#demo')}>
              {t.hero.ctaSecondary}
            </a>
          </div>
          <div className="hero-trust"><span className="dot" /> {t.hero.trustedBy}</div>
        </Reveal>

        <Reveal delay={120} variant="right" className="hero-visual">
          <div className="hpanel">
            <div className="hpanel-card">
              <div className="hpanel-head">
                <span className="hpanel-title">{t.demo.recommended}</span>
                <span className="hpanel-badge">Harz Labs</span>
              </div>
              <div className="hpanel-recipe">
                <span><i style={{ background: '#6366f1' }} />Model Resin</span><b>58%</b>
                <span><i style={{ background: '#f59e0b' }} />Dental Sand A2</span><b>30%</b>
                <span><i style={{ background: '#06b6d4' }} />Industrial PP-like</span><b>12%</b>
              </div>
              <div className="hpanel-divider" />
              {bars.map((b) => (
                <div className="bar-row" key={b.k}>
                  <span className="k">{b.k}</span>
                  <span className="bar-track"><span className="bar-fill" style={{ '--w': `${b.pct}%` }} /></span>
                  <span className="v">{b.v}</span>
                </div>
              ))}
              <div className="hpanel-foot">
                <span>{t.demo.confidence}: <b>96.4%</b></span>
                <span>{t.demo.solveTime}: <b>0.42 s</b></span>
              </div>
            </div>

            <div className="float-chip chip-a">
              <span className="ic"><Icon name="target" size={18} stroke={2} /></span>
              <span>
                <span className="big">&lt; 1 s</span>
                <span className="sm" style={{ display: 'block' }}>{t.demo.optimize}</span>
              </span>
            </div>
            <div className="float-chip chip-b">
              <span className="ic"><Icon name="spark" size={18} stroke={2} /></span>
              <span>
                <span className="big">Few-shot</span>
                <span className="sm" style={{ display: 'block' }}>fine-tuning</span>
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
