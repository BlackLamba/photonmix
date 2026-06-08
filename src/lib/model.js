// Illustrative pseudo-model for the interactive demo.
// NOT a real materials model — designed to feel responsive and consistent.
//
// Concept: a base of ready-made commercial photopolymer resins (e.g. Harz Labs).
// The user blends these resins; the engine predicts properties of the blend
// (forward task) or recommends WHICH resins to mix to hit a target (inverse task).
//
// Property values are approximate, taken from public Harz Labs datasheets.
// Units: viscosity mPa·s, strength MPa, modulus GPa, hardness Shore D.

export const RESINS = [
  { id: 'basic_red',     name: 'Basic Red',            brand: 'Harz Labs', tag: 'basic',      viscosity: 700,  strength: 20, modulus: 0.9,  hardness: 82, color: '#ef4444' },
  { id: 'model',         name: 'Model Resin',          brand: 'Harz Labs', tag: 'model',      viscosity: 900,  strength: 45, modulus: 1.8,  hardness: 90, color: '#6366f1' },
  { id: 'dental_yellow', name: 'Dental Yellow Clear',  brand: 'Harz Labs', tag: 'dental',     viscosity: 1100, strength: 60, modulus: 2.3,  hardness: 91, color: '#eab308' },
  { id: 'dental_sand',   name: 'Dental Sand A2',       brand: 'Harz Labs', tag: 'dental',     viscosity: 1000, strength: 68, modulus: 2.6,  hardness: 88, color: '#f59e0b' },
  { id: 'pp_like',       name: 'Industrial PP-like',   brand: 'Harz Labs', tag: 'industrial', viscosity: 500,  strength: 35, modulus: 0.5,  hardness: 73, color: '#06b6d4' },
  { id: 'nylon_like',    name: 'Industrial Nylon-like',brand: 'Harz Labs', tag: 'industrial', viscosity: 850,  strength: 25, modulus: 0.28, hardness: 75, color: '#10b981' },
  { id: 'flex',          name: 'Industrial Flex',      brand: 'Harz Labs', tag: 'flex',       viscosity: 650,  strength: 13, modulus: 0.1,  hardness: 63, color: '#ec4899' },
];

export const PROP_KEYS = ['viscosity', 'strength', 'modulus', 'hardness'];

// Achievable ranges (blends are convex combos, so within component min/max).
export const PROP_RANGES = {
  viscosity: { min: 500, max: 1100 },
  strength: { min: 13, max: 68 },
  modulus: { min: 0.1, max: 2.6 },
  hardness: { min: 63, max: 91 },
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Normalize a weights object {resinId: number} to sum 1.
export function normalizeWeights(w) {
  const sum = RESINS.reduce((s, r) => s + Math.max(0, w[r.id] || 0), 0) || 1;
  const out = {};
  RESINS.forEach((r) => (out[r.id] = Math.max(0, w[r.id] || 0) / sum));
  return out;
}

// Predict blend properties from normalized weights.
// strength/modulus/hardness: mass-weighted average.
// viscosity: log-linear (geometric) mixing — closer to real blend behaviour.
export function predictBlend(wRaw) {
  const w = normalizeWeights(wRaw);
  let strength = 0, modulus = 0, hardness = 0, lnVisc = 0, active = 0;
  RESINS.forEach((r) => {
    const x = w[r.id];
    if (x > 0) active++;
    strength += x * r.strength;
    modulus += x * r.modulus;
    hardness += x * r.hardness;
    lnVisc += x * Math.log(r.viscosity);
  });
  const viscosity = Math.exp(lnVisc);

  // confidence: higher for fewer, well-represented components
  const conf = clamp(0.985 - Math.max(0, active - 2) * 0.018, 0.9, 0.985);

  return {
    viscosity: Math.round(viscosity),
    strength: +strength.toFixed(1),
    modulus: +modulus.toFixed(2),
    hardness: Math.round(hardness),
    confidence: +conf.toFixed(3),
  };
}

function scoreAgainstTarget(weights, target) {
  const pr = predictBlend(weights);
  let err = 0;
  PROP_KEYS.forEach((k) => {
    if (target[k] == null) return;
    const r = PROP_RANGES[k];
    const span = r.max - r.min;
    err += Math.abs((pr[k] - target[k]) / span);
  });
  return err / PROP_KEYS.length;
}

// Inverse task: target properties -> recommended resin blend (named resins).
// Tiny genetic algorithm over weight vectors, with a sparsity preference so the
// recommendation uses few resins (practical to mix in a lab).
export function optimizeBlend(target, { generations = 120, population = 90 } = {}) {
  const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const ids = RESINS.map((r) => r.id);
  const rand = () => Math.random();

  const randomGenome = () => {
    const g = {};
    // start sparse: 2-3 random resins
    const n = 2 + Math.floor(rand() * 2);
    const picks = [...ids].sort(() => rand() - 0.5).slice(0, n);
    ids.forEach((id) => (g[id] = picks.includes(id) ? rand() : 0));
    return normalizeWeights(g);
  };

  const fitness = (g) => {
    const active = ids.filter((id) => g[id] > 0.04).length;
    const sparsity = Math.max(0, active - 3) * 0.04;
    return scoreAgainstTarget(g, target) + sparsity;
  };

  let pop = Array.from({ length: population }, randomGenome);

  const mutate = (g) => {
    const m = { ...g };
    ids.forEach((id) => {
      if (rand() < 0.35) m[id] = clamp(m[id] + (rand() - 0.5) * 0.4, 0, 1);
      if (rand() < 0.08) m[id] = 0; // occasionally drop a resin (sparsify)
    });
    if (ids.every((id) => m[id] === 0)) m[ids[Math.floor(rand() * ids.length)]] = 1;
    return normalizeWeights(m);
  };

  const crossover = (a, b) => {
    const c = {};
    ids.forEach((id) => (c[id] = rand() < 0.5 ? a[id] : b[id]));
    if (ids.every((id) => c[id] === 0)) return a;
    return normalizeWeights(c);
  };

  for (let gen = 0; gen < generations; gen++) {
    pop.sort((a, b) => fitness(a) - fitness(b));
    const elite = pop.slice(0, Math.max(2, Math.floor(population * 0.2)));
    const next = [...elite];
    while (next.length < population) {
      const a = elite[Math.floor(rand() * elite.length)];
      const b = elite[Math.floor(rand() * elite.length)];
      next.push(mutate(crossover(a, b)));
    }
    pop = next;
  }

  pop.sort((a, b) => fitness(a) - fitness(b));
  let best = pop[0];

  // Clean up: drop tiny fractions (< 5%), renormalize, round to whole %.
  const cleaned = {};
  ids.forEach((id) => (cleaned[id] = best[id] >= 0.05 ? best[id] : 0));
  best = normalizeWeights(cleaned);

  const recipe = RESINS
    .map((r) => ({ ...r, fraction: best[r.id] }))
    .filter((r) => r.fraction > 0)
    .sort((a, b) => b.fraction - a.fraction);

  const predicted = predictBlend(best);
  const t1 = (typeof performance !== 'undefined' ? performance.now() : Date.now());

  return {
    weights: best,
    recipe,
    predicted,
    error: +(scoreAgainstTarget(best, target) * 100).toFixed(1),
    ms: Math.max(1, Math.round(t1 - t0)),
  };
}
