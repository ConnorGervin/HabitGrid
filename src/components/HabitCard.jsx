// A habit card: a cut-corner panel with a red glow, a coloured badge, name, a subtitle line, then its grid.
export default function HabitCard({ habit, subtitle, onClick, compact = false, children }) {
  const badge = compact ? 'h-8 w-8 text-sm' : 'h-10 w-10 text-base';
  const Header = (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={`grid shrink-0 place-items-center font-display font-bold ${badge}`}
        style={{ backgroundColor: habit.color, clipPath: 'polygon(25% 0, 100% 0, 100% 75%, 75% 100%, 0 100%, 0 25%)' }}
        aria-hidden="true"
      >
        {habit.name.trim().charAt(0).toUpperCase() || '•'}
      </span>
      <div className="min-w-0 flex-1">
        <div className={`truncate font-display font-semibold uppercase tracking-[0.06em] text-white ${compact ? 'text-[13px]' : 'text-[15px]'}`}>{habit.name}</div>
        {subtitle && <div className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-kitt-muted">{subtitle}</div>}
      </div>
    </div>
  );

  return (
    <div className="kitt-glow-wrap">
      <section className="kitt-card kitt-lift p-4">
        {onClick ? (
          <button onClick={onClick} className="block w-full text-left">
            {Header}
          </button>
        ) : (
          Header
        )}
        {children && <div className="mt-4">{children}</div>}
      </section>
    </div>
  );
}
