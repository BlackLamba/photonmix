import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/context';
import Icon from './Icon';
import Reveal from './Reveal';
import {
  RESINS, PROP_KEYS, PROP_RANGES,
  predictBlend, optimizeBlend, normalizeWeights,
} from '../lib/model';

function pctOf(value, key) {
  const r = PROP_RANGES[key];
  return Math.max(4, Math.min(100, ((value - r.min) / (r.max - r.min)) * 100));
}

// nice gram rounding: <100 -> 0.1, else whole grams
function grams(fraction, batch) {
  const g = fraction * batch;
  return batch <= 100 ? +g.toFixed(1) : Math.round(g);
}

// Batch size control (grams) — standalone so it never remounts on parent render
function BatchControl({ batch, setBatch, t }) {
  return (
    <div className="batch-row">
      <span className="batch-label">{t.demo.batchLabel}</span>
      <div className="batch-input">
        <input
          type="number" min="10" max="100000" step="10" value={batch}
          onChange={(e) => setBatch(Math.max(0, +e.target.value || 0))}
        />
        <span className="batch-unit">{t.demo.gram}</span>
      </div>
      <div className="batch-presets">
        {[100, 250, 500, 1000].map((g) => (
          <button key={g} className={`batch-chip ${batch === g ? 'on' : ''}`} onClick={() => setBatch(g)}>{g}{t.demo.gram}</button>
        ))}
      </div>
    </div>
  );
}

// Stacked bar showing resin proportions of a blend
function BlendBar({ recipe }) {
  return (
    <div className="blendbar">
      {recipe.map((r) => (
        <span
          key={r.id}
          className="blendbar-seg"
          style={{ width: `${r.fraction * 100}%`, background: r.color }}
          title={`${r.name} ${Math.round(r.fraction * 100)}%`}
        />
      ))}
    </div>
  );
}

export default function Demo() {
  const { t } = useI18n();
  const [tab, setTab] = useState('forward');
  const [batch, setBatch] = useState(500); // batch size in grams

  // --- Forward: weights per resin (0..100 raw) ---
  const [weights, setWeights] = useState({ model: 60, dental_sand: 40 });
  const normW = useMemo(() => normalizeWeights(weights), [weights]);
  const pred = useMemo(() => predictBlend(weights), [weights]);
  const activeRecipe = useMemo(
    () => RESINS.map((r) => ({ ...r, fraction: normW[r.id] })).filter((r) => r.fraction > 0.001).sort((a, b) => b.fraction - a.fraction),
    [normW]
  );

  // --- Inverse: target props ---
  const [target, setTarget] = useState({ viscosity: 800, strength: 50, modulus: 1.5, hardness: 85 });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const runOptimize = () => {
    setBusy(true);
    setResult(null);
    setTimeout(() => {
      setResult(optimizeBlend(target));
      setBusy(false);
    }, 420);
  };

  const propLabels = {
    viscosity: t.demo.viscosity, strength: t.demo.strength,
    modulus: t.demo.modulus, hardness: t.demo.hardness,
  };
  const propUnit = {
    viscosity: t.demo.units.visc, strength: t.demo.units.str,
    modulus: t.demo.units.mod, hardness: t.demo.units.hard,
  };

  const toggleResin = (id) => {
    setWeights((w) => {
      const next = { ...w };
      if (next[id] != null) delete next[id];
      else next[id] = 30;
      if (Object.keys(next).length === 0) return w;
      return next;
    });
  };

  return (
    <section className="section" id="demo">
      <div className="container">
        <Reveal className="shead">
          <span className="eyebrow">{t.demo.eyebrow}</span>
          <h2 className="h2">{t.demo.title}</h2>
          <p className="lead">{t.demo.subtitle}</p>
        </Reveal>

        <Reveal className="demo-wrap">
          <div className="card demo-card">
            <div className="demo-tabs">
              <button className={`demo-tab ${tab === 'forward' ? 'active' : ''}`} onClick={() => setTab('forward')}>
                {t.demo.tabForward}
              </button>
              <button className={`demo-tab ${tab === 'inverse' ? 'active' : ''}`} onClick={() => setTab('inverse')}>
                {t.demo.tabInverse}
              </button>
            </div>

            {tab === 'forward' ? (
              <div className="demo-body">
                <div className="demo-col">
                  <h4>{t.demo.baseResins}</h4>
                  <p className="demo-note" style={{ marginTop: -8, marginBottom: 14 }}>{t.demo.pickHint}</p>
                  <div className="resin-list">
                    {RESINS.map((r) => {
                      const on = weights[r.id] != null;
                      return (
                        <div key={r.id} className={`resin-item ${on ? 'on' : ''}`}>
                          <button className="resin-head" onClick={() => toggleResin(r.id)}>
                            <span className="resin-dot" style={{ background: r.color }} />
                            <span className="resin-name">{r.name}</span>
                            <span className="resin-brand">{r.brand}</span>
                            <span className={`resin-check ${on ? 'on' : ''}`}>
                              {on ? <Icon name="check" size={14} stroke={3} /> : '+'}
                            </span>
                          </button>
                          {on && (
                            <div className="resin-slider">
                              <input
                                type="range" min="0" max="100" value={weights[r.id]}
                                onChange={(e) => setWeights({ ...weights, [r.id]: +e.target.value })}
                                style={{ accentColor: r.color }}
                              />
                              <span className="resin-pct">{Math.round(normW[r.id] * 100)}%</span>
                              <span className="resin-gram">{grams(normW[r.id], batch)} {t.demo.gram}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <BatchControl batch={batch} setBatch={setBatch} t={t} />
                </div>

                <div className="demo-col">
                  <h4>{t.demo.blend}</h4>
                  <BlendBar recipe={activeRecipe} />
                  <div className="blend-legend">
                    {activeRecipe.map((r) => (
                      <span key={r.id} className="bl-tag">
                        <span className="sw" style={{ background: r.color }} />
                        {r.name} <b>{Math.round(r.fraction * 100)}%</b>
                        <span className="bl-gram">· {grams(r.fraction, batch)} {t.demo.gram}</span>
                      </span>
                    ))}
                  </div>

                  <h4 style={{ marginTop: 22 }}>{t.demo.properties}</h4>
                  {PROP_KEYS.map((k) => (
                    <div className="prop" key={k}>
                      <div className="top">
                        <span className="pname">{propLabels[k]}</span>
                        <span className="pval">{pred[k]}<span>{propUnit[k]}</span></span>
                      </div>
                      <div className="prop-track">
                        <div className="prop-fill" style={{ width: `${pctOf(pred[k], k)}%` }} />
                      </div>
                    </div>
                  ))}
                  <div className="demo-foot">
                    <span>{t.demo.confidence}: <b>{(pred.confidence * 100).toFixed(1)}%</b></span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="demo-body">
                <div className="demo-col">
                  <h4>{t.demo.target}</h4>
                  {PROP_KEYS.map((k) => {
                    const r = PROP_RANGES[k];
                    const step = k === 'modulus' ? 0.1 : k === 'viscosity' ? 10 : 1;
                    return (
                      <div className="slider-row" key={k}>
                        <div className="top">
                          <span className="name">{propLabels[k]}</span>
                          <span className="pct">{target[k]} {propUnit[k]}</span>
                        </div>
                        <input
                          type="range" min={r.min} max={r.max} step={step} value={target[k]}
                          onChange={(e) => setTarget({ ...target, [k]: +e.target.value })}
                        />
                      </div>
                    );
                  })}
                  <BatchControl batch={batch} setBatch={setBatch} t={t} />
                  <button className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={runOptimize} disabled={busy}>
                    {busy ? '…' : <>{t.demo.optimize} <Icon name="target" size={17} stroke={2} /></>}
                  </button>
                </div>

                <div className="demo-col">
                  <h4>{t.demo.recommended}</h4>
                  {result ? (
                    <>
                      <BlendBar recipe={result.recipe} />
                      <div className="recipe-list">
                        {result.recipe.map((r, i) => (
                          <div className="recipe-row" key={r.id}>
                            <span className="recipe-rank">{i + 1}</span>
                            <span className="recipe-dot" style={{ background: r.color }} />
                            <span className="recipe-name">
                              {r.name}
                              <span className="recipe-brand">{r.brand}</span>
                            </span>
                            <span className="recipe-amount">
                              <span className="recipe-frac">{Math.round(r.fraction * 100)}%</span>
                              <span className="recipe-gram">{grams(r.fraction, batch)} {t.demo.gram}</span>
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="ach-title">{t.demo.achievedTitle}</div>
                      <div className="achieved">
                        {PROP_KEYS.map((k) => (
                          <div className="ach-row" key={k}>
                            <span>{propLabels[k]}</span>
                            <span className="ach-v">{result.predicted[k]} <small>{propUnit[k]}</small></span>
                          </div>
                        ))}
                      </div>
                      <div className="demo-foot">
                        <span>{t.demo.solveTime}: <b>{(result.ms / 1000).toFixed(2)} s</b></span>
                        <span>{t.demo.matchLabel}: <b>{Math.max(0, 100 - result.error).toFixed(0)}%</b></span>
                      </div>
                    </>
                  ) : (
                    <div className="recipe-empty">
                      {busy ? '⚙️ …' : t.demo.emptyHint}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
