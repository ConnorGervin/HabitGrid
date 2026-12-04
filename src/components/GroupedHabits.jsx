import { groupHabits } from '../../shared/groups.js';
import GroupSection, { groupAnchor } from './GroupSection';
import GroupJumpBar from './GroupJumpBar';

// The habits split into groups: a jump bar, then one section per group.
// `renderCards(habits)` draws one group's habits, so each view keeps its own layout
// (the month view puts two cards per row).
export default function GroupedHabits({ habits, renderCards }) {
  const sections = groupHabits(habits);
  return (
    <div className="space-y-3">
      <GroupJumpBar sections={sections} />
      {sections.map((s) => (
        <GroupSection key={s.key} id={groupAnchor(s.key)} label={s.label} count={s.habits.length}>
          {renderCards(s.habits)}
        </GroupSection>
      ))}
    </div>
  );
}
