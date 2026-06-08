import { useEffect, useRef, useState } from 'react';

// Animates the first number found in `value` (e.g. "≤ 5%", "< 1 с", "24/7"),
// preserving any prefix/suffix. Falls back to static text when no number is found.
export default function CountUp({ value, duration = 1100 }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    started.current = false;
    const match = String(value).match(/(\D*)(\d+(?:[.,]\d+)?)(.*)/s);
    if (!match) { requestAnimationFrame(() => setDisplay(value)); return; }
    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr.replace(',', '.'));
    const decimals = numStr.includes('.') || numStr.includes(',') ? 1 : 0;

    const el = ref.current;
    if (!el) return;

    const run = () => {
      if (started.current) return;
      started.current = true;
      setDisplay(`${prefix}0${suffix}`);
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
        const cur = (target * eased).toFixed(decimals);
        setDisplay(`${prefix}${cur}${suffix}`);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { requestAnimationFrame(() => setDisplay(value)); return; }

    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) run(); }),
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  return <span ref={ref}>{display}</span>;
}
