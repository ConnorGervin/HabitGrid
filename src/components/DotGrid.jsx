import { useEffect, useRef } from 'react';

// Square dots, one per day, in columns of seven (a column is a week).
// Fixed-size dots; the grid scrolls sideways and opens on the most recent weeks.
// cellColor(iso, date) returns the dot's colour, or null for an empty dot.
export default function DotGrid({ columns, cellColor, label = 'Year progress' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
  }, [columns]);

  return (
    <div ref={ref} className="overflow-x-auto pb-1" role="img" aria-label={label}>
      <div
        className="grid w-max grid-flow-col gap-[3px]"
        style={{ gridTemplateRows: 'repeat(7, 9px)', gridAutoColumns: '9px' }}
      >
        {columns.flat().map((d, i) => {
          if (!d) return <span key={i} className="h-[9px] w-[9px]" />;
          const iso = toISODate(d);
          const color = cellColor(iso, d);
          return (
            <span
              key={i}
              className="h-[9px] w-[9px] rounded-[3px]"
              style={{ backgroundColor: color ?? 'transparent' }}
            />
          );
        })}
      </div>
    </div>
  );
}

const toISODate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
