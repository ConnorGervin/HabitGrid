import { useState } from 'react';
import Dialog from './Dialog';
import ConfirmSheet from './ConfirmSheet';
import { addHabit, updateHabit } from '../lib/store';
import { archiveHabit, removeHabit } from '../lib/actions';

const newOptionId = () =>
  globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 10);

// Colours offered for a habit. Existing habits keep whatever colour they already have.
// The first is the default for new habits, and matches DEFAULT_COLOR in shared/doc.js.
export const PALETTE = ['#16a34a', '#2563eb', '#9333ea', '#0d9488', '#db2777', '#eab308', '#9ca3af', '#f5f5f5'];

const MODES = [
  { id: 'daily', label: 'Daily', hint: 'Consecutive days ticked.' },
  { id: 'weekly', label: 'Weekly', hint: 'Consecutive weeks that reach your weekly target.' },
  { id: 'monthly', label: 'Monthly', hint: 'Consecutive months that reach the target, pro-rated by week.' },
];

// Create or edit one habit: name, colour, how its streak counts, weekly target, and reminder.
export default function HabitEditor({ habit, onClose }) {
  const [name, setName] = useState(habit?.name ?? '');
  const [color, setColor] = useState(habit?.color ?? PALETTE[0]);
  const [streakMode, setStreakMode] = useState(habit?.streakMode ?? 'daily');
  const [group, setGroup] = useState(habit?.group ?? '');
  // An old copy of a habit can have no group. Only send the group when it was changed here (or for a new habit).
  const [groupTouched, setGroupTouched] = useState(false);
  const [timesPerWeek, setTimesPerWeek] = useState(habit?.timesPerWeek ?? 7);
  const [remind, setRemind] = useState(habit?.reminder?.enabled ?? false);
  const [time, setTime] = useState(habit?.reminder?.time ?? '08:00');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [options, setOptionsList] = useState(habit?.options ?? []);

  const save = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanOptions = options
      .filter((o) => o.label.trim())
      .map((o) => ({ id: o.id, label: o.label.trim().slice(0, 20), icon: o.icon.trim().slice(0, 16) }));
    const fields = { name: name.trim(), color, streakMode, timesPerWeek, options: cleanOptions, reminder: { enabled: remind, time } };
    if (!habit || groupTouched) fields.group = group;
    if (habit) updateHabit(habit.id, fields);
    else addHabit(fields);
    onClose();
  };

  const archive = () => {
    archiveHabit(habit);
    onClose();
  };

  const confirmDelete = () => {
    removeHabit(habit);
    onClose();
  };

  const modeHint = MODES.find((m) => m.id === streakMode)?.hint;

  return (
    <>
    <Dialog title={habit ? 'Edit habit' : 'New habit'} onClose={onClose}>
      <form onSubmit={save} className="space-y-5">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Name</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            placeholder="e.g. Read 20 pages"
            className="w-full rounded-[2px] border border-kitt-line bg-kitt-surface px-3 py-2.5 outline-none focus:border-kitt-red"
          />
        </label>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Colour</legend>
          <div className="flex flex-wrap gap-2">
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Colour ${c}`}
                aria-pressed={color === c}
                className={`grid h-11 w-11 place-items-center rounded-full ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-kitt-card' : ''}`}
              >
                <span className="h-8 w-8 rounded-full" style={{ backgroundColor: c }} />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-sm font-medium">Options (optional)</legend>
          <p className="mb-2 text-xs text-kitt-muted">Use these for a habit with several activities, such as Basketball or Gym. Tap a day to cycle, or press and hold to pick several.</p>
          <div className="space-y-2">
            {options.map((o, i) => (
              <div key={o.id} className="flex items-center gap-2">
                <input
                  aria-label={`Option ${i + 1} icon`}
                  value={o.icon}
                  maxLength={8}
                  placeholder="🏀"
                  onChange={(e) => setOptionsList(options.map((x) => (x.id === o.id ? { ...x, icon: e.target.value } : x)))}
                  className="min-h-[44px] w-14 rounded-[2px] border border-kitt-line bg-kitt-surface text-center outline-none focus:border-kitt-red"
                />
                <input
                  aria-label={`Option ${i + 1} name`}
                  value={o.label}
                  maxLength={20}
                  placeholder="e.g. Basketball"
                  onChange={(e) => setOptionsList(options.map((x) => (x.id === o.id ? { ...x, label: e.target.value } : x)))}
                  className="min-h-[44px] min-w-0 flex-1 rounded-[2px] border border-kitt-line bg-kitt-surface px-3 outline-none focus:border-kitt-red"
                />
                <button type="button" onClick={() => setOptionsList(options.filter((x) => x.id !== o.id))} className="grid min-h-[44px] min-w-[44px] place-items-center text-red-400" aria-label={`Remove option ${i + 1}`}>✕</button>
              </div>
            ))}
            {options.length < 8 && (
              <button
                type="button"
                onClick={() => setOptionsList([...options, { id: newOptionId(), label: '', icon: '' }])}
                className="min-h-[44px] w-full rounded-[2px] border border-dashed border-[rgba(255,34,34,0.45)] text-sm text-[#d9d0dd] hover:bg-white/5"
              >
                + Add option
              </button>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Group</legend>
          <div className="grid grid-cols-5 gap-1 rounded-[2px] bg-kitt-surface p-1">
            {[['', 'None'], ['morning', 'Morning'], ['food', 'Food'], ['fitness', 'Fitness'], ['bedtime', 'Bedtime']].map(([key, label]) => (
              <button
                key={key || 'none'}
                type="button"
                onClick={() => {
                  setGroup(key);
                  setGroupTouched(true);
                }}
                aria-pressed={group === key}
                className={`min-h-[44px] rounded-[2px] px-1 text-[11px] ${group === key ? 'kitt-btn font-medium' : 'text-[#d9d0dd]'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {group === '' && <p className="mt-2 text-xs text-[#8e8e93]">Not in a group yet. It's listed under Other.</p>}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Show streak</legend>
          <div className="grid grid-cols-3 gap-1 rounded-[2px] bg-kitt-surface p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setStreakMode(m.id)}
                aria-pressed={streakMode === m.id}
                className={`min-h-[44px] rounded-[2px] text-sm ${streakMode === m.id ? 'kitt-btn font-medium' : 'text-[#d9d0dd]'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-kitt-muted">{modeHint}</p>
        </fieldset>

        <div className="flex items-center justify-between rounded-[2px] bg-kitt-surface p-3">
          <div>
            <div className="text-sm font-medium">Times per week</div>
            <div className="text-xs text-kitt-muted">{timesPerWeek === 7 ? 'Every day' : `${timesPerWeek} day${timesPerWeek === 1 ? '' : 's'} a week`}</div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setTimesPerWeek((n) => Math.max(1, n - 1))} className="grid h-11 w-11 place-items-center rounded-full bg-kitt-raised" aria-label="Fewer times per week">−</button>
            <span className="w-4 text-center tabular-nums">{timesPerWeek}</span>
            <button type="button" onClick={() => setTimesPerWeek((n) => Math.min(7, n + 1))} className="grid h-11 w-11 place-items-center rounded-full bg-kitt-raised" aria-label="More times per week">+</button>
          </div>
        </div>

        <div className="rounded-[2px] bg-kitt-surface p-3">
          <label className="flex min-h-[44px] items-center justify-between gap-3">
            <span className="text-sm font-medium">Remind me</span>
            <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} className="h-6 w-6 accent-kitt-red" />
          </label>
          {remind && (
            <label className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-[#d9d0dd]">Every day at</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="min-h-[44px] rounded-md bg-black px-2" />
            </label>
          )}
          <p className="mt-2 text-xs text-kitt-muted">Reminders arrive as notifications once you turn them on in Settings. Nothing is sent for habits you've already ticked that day.</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {habit ? (
            <div className="flex gap-1">
              <button type="button" onClick={archive} className="min-h-[44px] rounded-[2px] px-3 text-sm text-[#d9d0dd] hover:bg-kitt-surface">Archive</button>
              <button type="button" onClick={() => setConfirmingDelete(true)} className="min-h-[44px] rounded-[2px] px-3 text-sm text-red-400 hover:bg-red-950/40">Delete</button>
            </div>
          ) : <span />}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="min-h-[44px] rounded-[2px] px-4 text-sm text-[#d9d0dd] hover:bg-kitt-surface">Cancel</button>
            <button type="submit" disabled={!name.trim()} className="min-h-[44px] rounded-[2px] kitt-btn px-4 text-sm font-semibold disabled:opacity-50">
              Save
            </button>
          </div>
        </div>
      </form>

    </Dialog>
    {confirmingDelete && (
      <ConfirmSheet
        title={`Delete "${habit.name}"?`}
        message="It will be removed on all devices."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    )}
    </>
  );
}
