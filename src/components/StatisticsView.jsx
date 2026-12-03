import { useState } from 'react';
import { visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { yearStats } from '../../shared/streak.js';
import { yearColumns, todayISO, toISO } from '../lib/dates';
import { plural, rateText } from '../lib/format';
import DotGrid from './DotGrid';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

// Year overview across all habits, four totals in digit boxes, and a monthly chart.
export default function StatisticsView({ doc }) {
  const today = todayISO();
  const [year, setYear] = useState(new Date().getFullYear());
  const habits = visibleHabits(doc);
  const stats = yearStats(doc.checks, habits, year, today);
  const columns = yearColumns(year);

  return (
    <div className="space-y-5">
      <div className="kitt-glow-wrap">
        <div className="kitt-card flex items-center justify-between px-2 py-2">
          <button onClick={() => setYear((y) => y - 1)} className="kitt-btn-outline min-h-[44px] min-w-[44px] px-0" aria-label="Previous year">‹</button>
          <span className="font-display text-[15px] font-bold tracking-[0.2em] text-white">{year}</span>
          <button onClick={() => setYear((y) => y + 1)} disabled={year >= new Date().getFullYear()} className="kitt-btn-outline min-h-[44px] min-w-[44px] px-0 disabled:opacity-30" aria-label="Next year">›</button>
        </div>
      </div>

      <div className="kitt-glow-wrap">
        <section className="kitt-card p-4">
          <p className="kitt-eyebrow mb-3 text-[10px]">// All habits, every day</p>
          <DotGrid
            columns={columns}
            label={`All habits, ${year}`}
            cellColor={(iso) => {
              if (iso > today) return null;
              const ratio = habits.length ? habits.filter((h) => isDone(doc, h.id, iso)).length / habits.length : 0;
              return ratio ? `rgba(255,34,34,${0.25 + ratio * 0.75})` : '#2a0c0c';
            }}
          />
        </section>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Stat label="Completed days" value={stats.completedDays} caption={plural(stats.completedDays, 'day')} />
        <Stat label="Completion rate" value={rateText(stats.completedDays, stats.possibleDays)} caption={`${stats.completedDays} of ${plural(stats.possibleDays, 'day')}`} />
        <Stat label="Current streak" value={stats.currentStreak} caption={plural(stats.currentStreak, 'day')} />
        <Stat label="Best streak" value={stats.bestStreak} caption={plural(stats.bestStreak, 'day')} />
      </div>

      <div className="kitt-glow-wrap">
        <section className="kitt-card p-4">
          <p className="kitt-eyebrow mb-3 text-[10px]">// Monthly completions</p>
          <MonthlyChart values={stats.monthly} />
        </section>
      </div>
    </div>
  );
}

// Each character of the value in its own red digit box. Symbols (. and %) are set plainly.
function Digits({ value }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1" aria-hidden="true">
      {String(value).split('').map((ch, i) =>
        /[0-9]/.test(ch) ? (
          <span key={i} className="kitt-digit">{ch}</span>
        ) : (
          <span key={i} className="px-0.5 font-display text-[22px] font-bold text-kitt-red kitt-glow">{ch}</span>
        ),
      )}
    </span>
  );
}

function Stat({ label, value, caption }) {
  return (
    <div className="kitt-glow-wrap">
      <div className="kitt-card h-full p-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-kitt-muted">{label}</div>
        <div className="mt-3">
          <Digits value={value} />
          <span className="sr-only">{value}</span>
        </div>
        <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-kitt-muted">{caption}</div>
      </div>
    </div>
  );
}

// Inline SVG area chart with a red glow, no chart library.
function MonthlyChart({ values }) {
  const W = 300;
  const H = 120;
  const PAD = 12;
  const max = Math.max(1, ...values);
  const x = (i) => PAD + (i / 11) * (W - 2 * PAD);
  const y = (v) => H - (v / max) * (H - 10);
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const baseline = `${x(0)},${H} ${points} ${x(11)},${H}`;
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label={`Completions per month: ${values.join(', ')}`}>
      <polygon points={baseline} fill="#ff2222" fillOpacity="0.2" />
      <polyline points={points} fill="none" stroke="#ff2222" strokeWidth="2" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 4px #ff2222)' }} />
      {MONTHS.map((m, i) => (
        <text key={i} x={x(i)} y={H + 14} fontSize="10" fill="#a99cb4" textAnchor="middle" fontFamily="Space Mono, monospace">{m}</text>
      ))}
    </svg>
  );
}
