import { useEffect, useRef } from 'react';

// KITT-style scanner: a row of crisp LED segments. A lit cluster sweeps left and right,
// with soft neighbours and a glow on the brightest segments. Decorative, so hidden from screen readers.
const SEGMENTS = 12;
const PERIOD_MS = 2400; // one full sweep out and back

export default function KittScanner({ className = '' }) {
  const cells = useRef([]);

  useEffect(() => {
    const draw = (pos) => {
      cells.current.forEach((el, i) => {
        if (!el) return;
        const k = Math.max(0, 1 - Math.abs(i - pos) / 1.6); // 0..1, lit near `pos`
        if (k <= 0) {
          el.style.background = '#2a0606';
          el.style.boxShadow = 'none';
        } else {
          // Brightest segment gets a hot core, like the reference's lit LED.
          el.style.background = k > 0.85 ? '#ff5a5a' : `rgba(255,34,34,${(0.5 + 0.5 * k).toFixed(3)})`;
          el.style.boxShadow = k > 0.55
            ? `0 0 6px rgba(255,34,34,${k.toFixed(2)}), 0 0 14px rgba(255,34,34,${(0.5 * k).toFixed(2)})`
            : 'none';
        }
      });
    };

    // Reduced motion: no sweep. The centre of the bar is lit and steady.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw((SEGMENTS - 1) / 2);
      return;
    }

    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = ((now - start) % PERIOD_MS) / PERIOD_MS; // 0..1 over one out-and-back
      const tri = t < 0.5 ? t * 2 : (1 - t) * 2; // triangle wave 0..1..0
      draw(tri * (SEGMENTS - 1));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={`flex h-1 gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} ref={(el) => (cells.current[i] = el)} className="h-1 flex-1" style={{ background: '#2a0606' }} />
      ))}
    </div>
  );
}
