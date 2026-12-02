// A habit card: coloured badge, name, a one-line subtitle (streak and progress), then its grid.
export default function HabitCard({ habit, subtitle, onClick, compact = false, children }) {
  const badge = compact ? 'h-8 w-8 text-sm' : 'h-10 w-10 text-base';
  const Header = (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={`grid shrink-0 place-items-center rounded-full font-bold text-black/80 ${badge}`}
        style={{ backgroundColor: habit.color }}
        aria-hidden="true"
      >
        {habit.name.trim().charAt(0).toUpperCase() || '•'}
      </span>
      <div className="min-w-0 flex-1">
        <div className={`truncate font-semibold text-white ${compact ? 'text-[14px]' : 'text-[15px]'}`}>{habit.name}</div>
        {subtitle && <div className="truncate text-[12px] text-[#8e8e93]">{subtitle}</div>}
      </div>
    </div>
  );

  return (
    <section className="rounded-[22px] border border-white/[0.07] bg-[#0b0b0b] p-4">
      {onClick ? (
        <button onClick={onClick} className="block w-full text-left" aria-label={`Edit ${habit.name}`}>
          {Header}
        </button>
      ) : (
        Header
      )}
      {children && <div className="mt-3.5">{children}</div>}
    </section>
  );
}
