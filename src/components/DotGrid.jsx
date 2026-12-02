// Square dots, one per day, in columns of seven (a column is a week). The grid fills its width.
// cellColor(iso, date) returns the dot's colour, or null for an empty dot.
export default function DotGrid({ columns, cellColor, label = 'Year progress' }) {
  return (
    <div
      className="grid w-full gap-[2.5px]"
      style={{
        gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
        gridTemplateRows: 'repeat(7, minmax(0, 1fr))',
        gridAutoFlow: 'column',
      }}
      role="img"
      aria-label={label}
    >
      {columns.flat().map((d, i) => {
        if (!d) return <span key={i} className="aspect-square w-full" />;
        const color = cellColor(toISODate(d), d);
        return (
          <span
            key={i}
            className="aspect-square w-full rounded-[2px]"
            style={{ backgroundColor: color ?? 'transparent' }}
          />
        );
      })}
    </div>
  );
}

const toISODate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
