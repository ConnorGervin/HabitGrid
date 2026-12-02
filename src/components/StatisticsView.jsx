import { useState } from 'react';
import { visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { yearStats } from '../../shared/streak.js';
import { yearColumns, todayISO, toISO } from '../lib/dates';
import { plural, rateText } from '../lib/format';
import DotGrid from './DotGrid';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

// Year overview across all habits, four totals, and a monthly completions chart.
export default function StatisticsView({ doc }) {
  const today = todayISO();
  const [year, setYear] = useState(new Date().getFullYear());
  const habits = visibleHabits(doc);
  const stats = yearStats(doc.checks, habits, year, today);
  const columns = yearColumns(year);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-[22px] border border-white/[0.07] bg-[#0b0b0b] px-2 py-2">
        <button onClick={() => setYear((y) => y - 1)} className="grid min-h-[44px] min-w-[44px] place-items-center text-[#c7c7cc] hover:text-white" aria-label="Previous year">‹</button>
        <span className="font-medium tabular-nums">{year}</span>
        <button onClick={() => setYear((y) => y + 1)} disabled={year >= new Date().getFullYear()} className="grid min-h-[44px] min-w-[44px] place-items-center text-[#c7c7cc] hover:text-white disabled:opacity-30" aria-label="Next year">›</button>
      </div>

      <section className="rounded-[22px] border border-white/[0.07] bg-[#0b0b0b] p-4">
        <p className="mb-3 text-xs text-[#8e8e93]">Every habit, every day. Brighter means more habits done.</p>
        <DotGrid
          columns={columns}
          label={`All habits, ${year}`}
          cellColor={(iso) => {
            if (iso > today) return null;
            const ratio = habits.length ? habits.filter((h) => isDone(doc, h.id, iso)).length / habits.length : 0;
            return ratio ? `rgba(52,199,89,${0.25 + ratio * 0.75})` : '#1c1c1e';
          }}
        />
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Completed days" value={stats.completedDays} caption={plural(stats.completedDays, 'day')} />
        <Stat label="Completion rate" value={rateText(stats.completedDays, stats.possibleDays)} caption={`${stats.completedDays} of ${plural(stats.possibleDays, 'day')}`} />
        <Stat label="Current streak" value={stats.currentStreak} caption={plural(stats.currentStreak, 'day')} />
        <Stat label="Best streak" value={stats.bestStreak} caption={plural(stats.bestStreak, 'day')} />
      </div>

      <section className="rounded-[22px] border border-white/[0.07] bg-[#0b0b0b] p-4">
        <h2 className="mb-3 text-sm text-[#c7c7cc]">Monthly completions</h2>
        <MonthlyChart values={stats.monthly} />
      </section>
    </div>
  );
}

function Stat({ label, value, caption }) {
  return (
    <div className="rounded-[22px] border border-white/[0.07] bg-[#0b0b0b] p-4">
      <div className="text-xs text-[#c7c7cc]">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-white">{value}</div>
      <div className="mt-1 text-xs text-[#8e8e93]">{caption}</div>
    </div>
  );
}

// Inline SVG area chart, no chart library.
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
      <polygon points={baseline} fill="#34c759" fillOpacity="0.25" />
      <polyline points={points} fill="none" stroke="#34c759" strokeWidth="2" strokeLinejoin="round" />
      {MONTHS.map((m, i) => (
        <text key={i} x={x(i)} y={H + 14} fontSize="10" fill="#8e8e93" textAnchor="middle">{m}</text>
      ))}
    </svg>
  );
}
