// Every change a user makes goes through here, so each one can offer an Undo.
// Undo is itself an ordinary edit (a newer updatedAt), so it syncs like any other change.
import { toggleCheck, setArchived, deleteHabit, updateHabit } from './store';
import { toast } from './toast';

export function tickCell(habit, iso, wasDone) {
  toggleCheck(habit.id, iso);
  toast(wasDone ? 'Marked not done' : 'Marked done', {
    actionLabel: 'Undo',
    action: () => toggleCheck(habit.id, iso),
  });
}

export function archiveHabit(habit) {
  setArchived(habit.id, true);
  toast(`Archived ${habit.name}`, {
    actionLabel: 'Undo',
    action: () => setArchived(habit.id, false),
  });
}

export function removeHabit(habit) {
  deleteHabit(habit.id);
  toast(`Deleted ${habit.name}`, {
    actionLabel: 'Undo',
    action: () => updateHabit(habit.id, { deleted: false }),
  });
}
