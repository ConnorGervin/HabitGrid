import { useState } from 'react';
import Dialog from './Dialog';
import ConfirmSheet from './ConfirmSheet';
import { activeHabits, visibleHabits, moveHabit, setArchived, getDoc } from '../lib/store';
import { removeHabit } from '../lib/actions';

// Reorder the visible habits, and restore or delete archived ones.
export default function ManageHabits({ onClose }) {
  const visible = visibleHabits();
  const archived = activeHabits(getDoc()).filter((h) => h.archived);
  const [pendingDelete, setPendingDelete] = useState(null);

  return (
    <>
    <Dialog title="Manage habits" onClose={onClose}>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Reorder</h3>
        {visible.length === 0 && <p className="text-sm text-kitt-muted">No habits yet.</p>}
        {visible.map((h, i) => (
          <div key={h.id} className="flex items-center gap-3 rounded-[2px] bg-kitt-surface p-2 pl-3">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: h.color }} />
            <span className="min-w-0 flex-1 truncate text-sm">{h.name}</span>
            <button onClick={() => moveHabit(h.id, 'up')} disabled={i === 0} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-md disabled:opacity-30" aria-label={`Move ${h.name} up`}>↑</button>
            <button onClick={() => moveHabit(h.id, 'down')} disabled={i === visible.length - 1} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-md disabled:opacity-30" aria-label={`Move ${h.name} down`}>↓</button>
          </div>
        ))}
      </section>

      <section className="mt-6 space-y-2">
        <h3 className="text-sm font-semibold">Archived</h3>
        {archived.length === 0 && <p className="text-sm text-kitt-muted">Nothing archived. Archive a habit from its editor to hide it without losing its history.</p>}
        {archived.map((h) => (
          <div key={h.id} className="flex flex-wrap items-center gap-2 rounded-[2px] bg-kitt-surface p-3">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: h.color }} />
            <span className="min-w-0 flex-1 truncate text-sm">{h.name}</span>
            <button onClick={() => setArchived(h.id, false)} className="min-h-[44px] rounded-[2px] px-3 text-sm font-semibold text-kitt-red">Restore</button>
            <button onClick={() => setPendingDelete(h)} className="min-h-[44px] rounded-[2px] bg-red-500/20 px-3 text-sm text-red-300">Delete</button>
          </div>
        ))}
      </section>

    </Dialog>
      {pendingDelete && (
        <ConfirmSheet
          title={`Delete "${pendingDelete.name}"?`}
          message="It will be removed on all devices."
          confirmLabel="Delete"
          onConfirm={() => {
            removeHabit(pendingDelete);
            setPendingDelete(null);
          }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}
