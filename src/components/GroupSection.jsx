import { plural } from '../lib/format';

// A labelled block of habits, e.g. "// MORNING · 2 HABITS". Used by the week, month and year views.
export default function GroupSection({ label, count, children }) {
  return (
    <section aria-label={label} className="space-y-3">
      <p className="kitt-eyebrow pt-2 text-[11px]">
        // {label} · {plural(count, 'habit')}
      </p>
      {children}
    </section>
  );
}
