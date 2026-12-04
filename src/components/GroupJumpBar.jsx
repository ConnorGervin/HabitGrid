import { groupAnchor } from './GroupSection';

// One chip per group. Tapping a chip scrolls to that group's heading. The bar stays
// pinned under the top line while you scroll, so the groups are always one tap away.
export default function GroupJumpBar({ sections }) {
  const jump = (key) => {
    const section = document.getElementById(groupAnchor(key));
    if (!section) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    // Move focus to the heading for keyboard and screen-reader users, without a second scroll.
    section.querySelector('h2')?.focus({ preventScroll: true });
  };

  return (
    <nav
      aria-label="Jump to group"
      className="sticky top-[3px] z-30 -mx-5 border-b border-kitt-line bg-[#0a0000]/95 px-5 py-2 backdrop-blur-sm md:-mx-8 md:px-8"
    >
      {/* The row runs to the screen edge, so a chip that doesn't fit peeks in and shows there is more to scroll to. */}
      <ul className="-mr-5 flex gap-2 overflow-x-auto pr-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mr-8 md:pr-8">
        {sections.map((s) => (
          <li key={s.key} className="shrink-0">
            <button
              type="button"
              onClick={() => jump(s.key)}
              className="kitt-btn-outline flex min-h-[44px] items-center gap-2 px-3 font-display text-[11px] uppercase tracking-[0.14em]"
            >
              {s.label}
              <span className="font-mono tabular-nums text-kitt-muted">{s.habits.length}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
