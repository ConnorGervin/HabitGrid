import StreakPill from './StreakPill';

// A habit's header row: coloured badge, name, and its streak. Children (a grid) go below.
export default function HabitCard({ habit, streak, subtitle, onClick, children }) {
  const Header = (
    <div className="flex items-center gap-3">
      <span
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-semibold text-white"
        style={{ backgroundColor: habit.color, boxShadow: `inset 0 0 0 2px ${habit.color}` }}
        aria-hidden="true"
      >
        {habit.name.trim().charAt(0).toUpperCase() || '•'}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-base font-medium text-white">{habit.name}</div>
        {subtitle && <div className="truncate text-xs text-[#8e8e93]">{subtitle}</div>}
      </div>
      <StreakPill value={streak.current} label={`Current streak, best ${streak.best}`} />
    </div>
  );

  return (
    <section className="rounded-[20px] border border-[#1c1c1e] bg-[#0b0b0c] p-4">
      {onClick ? (
        <button onClick={onClick} className="block w-full text-left" aria-label={`Edit ${habit.name}`}>
          {Header}
        </button>
      ) : (
        Header
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}
