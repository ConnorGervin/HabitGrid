// The filter bar: an "All" chip, then one chip per group that has habits. Tapping a group
// shows only that group; "All" shows every group again. Pinned under the top line while you scroll.
export default function GroupFilterBar({ sections, total, filter, onChange }) {
  const chip = (key, label, count) => {
    const active = filter === key;
    return (
      <button
        type="button"
        aria-pressed={active}
        onClick={() => onChange(key)}
        className={`flex min-h-[44px] items-center gap-2 px-3 font-display text-[11px] uppercase tracking-[0.14em] ${active ? 'kitt-btn' : 'kitt-btn-outline'}`}
      >
        {label}
        <span className="font-mono tabular-nums opacity-70">{count}</span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Filter by group"
      className="sticky top-[3px] z-30 -mx-5 border-b border-kitt-line bg-[#0a0000]/95 px-5 py-2 backdrop-blur-sm md:-mx-8 md:px-8"
    >
      <div className="flex items-stretch gap-2">
        {/* "All" stays put, so the filter can always be cleared. */}
        <div className="shrink-0">{chip('all', 'All', total)}</div>
        {/* The groups scroll sideways. The row runs to the screen edge, so a chip that doesn't fit peeks in. */}
        <ul className="-mr-5 flex min-w-0 flex-1 gap-2 overflow-x-auto pr-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mr-8 md:pr-8">
          {sections.map((s) => (
            <li key={s.key} className="shrink-0">
              {chip(s.key, s.label, s.habits.length)}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
