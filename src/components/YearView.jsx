import { visibleHabits } from '../lib/store';
import { isDone } from '../../shared/doc.js';
import { streaks } from '../../shared/streak.js';
import { yearColumns, todayISO, toISO } from '../lib/dates';
import HabitCard from './HabitCard';
import DotGrid from './DotGrid';

// One full-width dot grid per habit for the current year. Read-only: tick in Week or Month.
export default function YearView({ doc, year }) {
  const today = todayISO();
  const columns = yearColumns(year);
  const habits = visibleHabits(doc);

  return (
    <div className="space-y-3">
      {habits.map((habit) => {
        const { current } = streaks(doc.checks, habit, today);
        const doneDays = columns.flat().filter((d) => d && isDone(doc, habit.id, toISO(d))).length;
        return (
          <HabitCard key={habit.id} habit={habit} subtitle={`🔥 ${current} · ${doneDays} days in ${year}`}>
            <DotGrid
              columns={columns}
              cellColor={(iso) => {
                if (iso > today) return null;
                return isDone(doc, habit.id, iso) ? habit.color : `${habit.color}26`;
              }}
            />
          </HabitCard>
        );
      })}
    </div>
  );
}
