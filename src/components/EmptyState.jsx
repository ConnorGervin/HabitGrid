import { PALETTE } from './HabitEditor';

const SUGGESTIONS = ['Drink water', 'Walk 20 min', 'Read 10 pages'];

// Shown on the Week tab until the first habit exists. Written as a KITT callout.
export default function EmptyState({ onAdd, onSuggest }) {
  return (
    <section className="kitt-glow-wrap">
      <div className="kitt-card p-6">
        <p className="kitt-eyebrow mb-3 text-[11px]">// First run</p>
        <h2 className="font-display text-[22px] font-bold uppercase leading-tight tracking-[0.04em] text-white">
          Build a habit, <span className="text-kitt-red kitt-glow">one day at a time</span>
        </h2>
        <p className="kitt-callout mt-4 text-[#d9d0dd]">
          Track daily habits in a weekly grid. Stored on this device. No account needed.
        </p>
        <button onClick={onAdd} className="kitt-btn mt-6 min-h-[52px] w-full">
          Add habit
        </button>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-kitt-muted">Or start with one of these</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((name, i) => (
            <li key={name}>
              <button
                onClick={() => onSuggest(name, PALETTE[i % PALETTE.length])}
                className="kitt-btn-outline min-h-[44px] px-4 text-[12px]"
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
