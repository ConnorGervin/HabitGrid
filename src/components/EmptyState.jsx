import { PALETTE } from './HabitEditor';

const SUGGESTIONS = ['Drink water', 'Walk 20 min', 'Read 10 pages'];

// Shown on the Week tab until the first habit exists.
export default function EmptyState({ onAdd, onSuggest }) {
  return (
    <section className="rounded-[22px] border border-white/[0.07] bg-[#0b0b0b] p-5 text-center">
      <h2 className="text-lg font-semibold text-white">Build a habit, one day at a time</h2>
      <p className="mt-2 text-sm text-[#c7c7cc]">Track daily habits in a weekly grid. Stored on this device. No account needed.</p>
      <button onClick={onAdd} className="mt-4 min-h-[44px] w-full rounded-xl bg-[#34c759] font-semibold text-black">
        Add habit
      </button>
      <p className="mt-5 text-xs text-[#8e8e93]">Or start with one of these:</p>
      <ul className="mt-2 flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((name, i) => (
          <li key={name}>
            <button
              onClick={() => onSuggest(name, PALETTE[i % PALETTE.length])}
              className="min-h-[40px] rounded-full border border-white/15 px-4 text-sm text-white hover:bg-white/5"
            >
              {name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
