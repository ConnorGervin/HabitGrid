import { useState } from 'react';
import { visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { yearStats } from '../../shared/streak.js';
import { yearColumns, todayISO } from '../lib/dates';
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
      <div className="flex items-center justify-between rounded-[20px] border border-[#1c1c1e] bg-[#0b0b0c] p-4">
        <button onClick={() => setYear((y) => y - 1)} className="px-2 py-1 text-[#8e8e93] hover:text-white" aria-label="Previous year">‹</button>
        <span className="font-medium tabular-nums">{year}</span>
        <button onClick={() => setYear((y) => y + 1)} disabled={year >= new Date().getFullYear()} className="px-2 py-1 text-[#8e8e93] hover:text-white disabled:opacity-30" aria-label="Next year">›</button>
      </div>

      <section className="rounded-[20px] border border-[#1c1c1e] bg-[#0b0b0c] p-4">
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
        <Stat label="Completed days" value={stats.completedDays} />
        <Stat label="Completion rate" value={`${stats.completionRate}%`} />
        <Stat label="Current streak" value={stats.currentStreak} />
        <Stat label="Best streak" value={stats.bestStreak} />
      </div>

      <section className="rounded-[20px] border border-[#1c1c1e] bg-[#0b0b0c] p-4">
        <h2 className="mb-3 text-sm text-[#8e8e93]">Monthly completions</h2>
        <MonthlyChart values={stats.monthly} />
      </section>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-[20px] border border-[#1c1c1e] bg-[#0b0b0c] p-4">
      <div className="text-xs text-[#8e8e93]">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-white">{value}</div>
    </div>
  );
}

// Inline SVG area chart, no chart library.
function MonthlyChart({ values }) {
  const W = 300;
  const H = 120;
  const PAD = 12; // room for the first and last month letters
  const max = Math.max(1, ...values);
  const x = (i) => PAD + (i / 11) * (W - 2 * PAD);
  const y = (v) => H - (v / max) * (H - 10);
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const baseline = `${x(0)},${H} ${points} ${x(11)},${H}`;
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label="Completions per month">
      <polygon points={baseline} fill="#34c759" fillOpacity="0.25" />
      <polyline points={points} fill="none" stroke="#34c759" strokeWidth="2" strokeLinejoin="round" />
      {MONTHS.map((m, i) => (
        <text key={i} x={x(i)} y={H + 14} fontSize="9" fill="#8e8e93" textAnchor="middle">{m}</text>
      ))}
    </svg>
  );
}
