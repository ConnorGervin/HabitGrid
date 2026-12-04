import { plural } from '../lib/format';

// The id a group's section gets, so the jump bar can scroll to it.
export const groupAnchor = (key) => `group-${key}`;

// A labelled block of habits: a heading with the group name and count, then its habits.
// Used by the week, month and year views.
export default function GroupSection({ id, label, count, children }) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-[72px] space-y-3">
      <h2
        id={headingId}
        tabIndex={-1}
        className="flex items-baseline justify-between gap-3 border-b-2 border-kitt-red pb-2 pt-3"
      >
        <span className="font-display text-[16px] font-bold uppercase tracking-[0.14em] text-white">{label}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-kitt-muted">{plural(count, 'habit')}</span>
      </h2>
      {children}
    </section>
  );
}
