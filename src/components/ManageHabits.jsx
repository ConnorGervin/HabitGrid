import Dialog from './Dialog';
import { activeHabits, visibleHabits, moveHabit, setArchived, deleteHabit, getDoc } from '../lib/store';

// Reorder the visible habits, and restore or delete archived ones.
export default function ManageHabits({ onClose }) {
  const visible = visibleHabits();
  const archived = activeHabits(getDoc()).filter((h) => h.archived);

  const remove = (h) => {
    if (window.confirm(`Delete "${h.name}" permanently? It will be removed on all devices.`)) deleteHabit(h.id);
  };

  return (
    <Dialog title="Manage habits" onClose={onClose}>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Reorder</h3>
        {visible.length === 0 && <p className="text-sm text-[#8e8e93]">No habits yet.</p>}
        {visible.map((h, i) => (
          <div key={h.id} className="flex items-center gap-3 rounded-xl bg-[#1c1c1e] p-3">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: h.color }} />
            <span className="min-w-0 flex-1 truncate text-sm">{h.name}</span>
            <button onClick={() => moveHabit(h.id, 'up')} disabled={i === 0} className="rounded-md px-2 py-1 disabled:opacity-30" aria-label={`Move ${h.name} up`}>↑</button>
            <button onClick={() => moveHabit(h.id, 'down')} disabled={i === visible.length - 1} className="rounded-md px-2 py-1 disabled:opacity-30" aria-label={`Move ${h.name} down`}>↓</button>
          </div>
        ))}
      </section>

      <section className="mt-6 space-y-2">
        <h3 className="text-sm font-semibold">Archived</h3>
        {archived.length === 0 && <p className="text-sm text-[#8e8e93]">Nothing archived. Archive a habit from its editor to hide it without losing its history.</p>}
        {archived.map((h) => (
          <div key={h.id} className="flex items-center gap-3 rounded-xl bg-[#1c1c1e] p-3">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: h.color }} />
            <span className="min-w-0 flex-1 truncate text-sm">{h.name}</span>
            <button onClick={() => setArchived(h.id, false)} className="rounded-lg px-3 py-1.5 text-sm text-[#34c759]">Restore</button>
            <button onClick={() => remove(h)} className="rounded-lg bg-red-500/20 px-3 py-1.5 text-sm text-red-300">Delete</button>
          </div>
        ))}
      </section>
    </Dialog>
  );
}
