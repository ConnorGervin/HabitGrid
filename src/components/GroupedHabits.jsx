import { groupHabits, groupsToShow } from '../../shared/groups.js';
import GroupSection from './GroupSection';
import GroupFilterBar from './GroupFilterBar';

// The habits split into groups, behind a filter bar. `filter` is 'all' or one group key;
// tapping a chip calls `onFilter`. The page does not scroll when a chip is tapped.
// `renderCards(habits)` draws one group's habits, so each view keeps its own layout
// (the month view puts two cards per row).
export default function GroupedHabits({ habits, renderCards, filter = 'all', onFilter }) {
  const sections = groupHabits(habits);
  // A filter for a group that no longer has habits falls back to "all".
  const active = sections.some((s) => s.key === filter) ? filter : 'all';
  const shown = groupsToShow(sections, active);

  const choose = (key) => {
    if (key === active) return;
    onFilter?.(key);
  };

  return (
    // Scroll anchoring is off inside the list. Otherwise, when a filter removes the card the browser
    // had anchored to, it jumps the page to the top. The filter must not move the page.
    <div className="space-y-3 [overflow-anchor:none]">
      <GroupFilterBar sections={sections} total={habits.length} filter={active} onChange={choose} />
      {shown.map((s) => (
        <GroupSection key={s.key} groupKey={s.key} label={s.label} count={s.habits.length}>
          {renderCards(s.habits)}
        </GroupSection>
      ))}
    </div>
  );
}
