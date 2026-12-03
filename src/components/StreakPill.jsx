// The small flame capsule that shows a habit's streak.
export default function StreakPill({ value, label }) {
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-kitt-surface px-2.5 py-1 text-sm font-medium tabular-nums text-white"
      title={label}
      aria-label={label ? `${label}: ${value}` : `Streak ${value}`}
    >
      <span aria-hidden="true">🔥</span>
      {value}
    </span>
  );
}
