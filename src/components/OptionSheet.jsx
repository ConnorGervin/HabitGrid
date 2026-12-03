import { useState } from 'react';
import Dialog from './Dialog';
import { chooseOptions } from '../lib/actions';
import { toggleOption } from '../../shared/options.js';
import { parseISO } from '../lib/dates';

// Pick several options for one habit on one day.
export default function OptionSheet({ habit, iso, selected, onClose }) {
  const [chosen, setChosen] = useState(selected);
  const day = parseISO(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  const save = () => {
    chooseOptions(habit, iso, chosen);
    onClose();
  };

  return (
    <Dialog title={`${habit.name}, ${day}`} onClose={onClose}>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm text-[#d9d0dd]">What did you do?</legend>
        {habit.options.map((o) => {
          const on = chosen.includes(o.id);
          return (
            <label key={o.id} className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl px-3 ${on ? 'bg-white/10' : 'bg-kitt-surface'}`}>
              <input type="checkbox" className="h-5 w-5 accent-kitt-red" checked={on} onChange={() => setChosen(toggleOption(chosen, o.id))} />
              <span className="text-xl" aria-hidden="true">{o.icon}</span>
              <span className="text-[15px]">{o.label}</span>
            </label>
          );
        })}
      </fieldset>
      <div className="mt-5 flex justify-end gap-2">
        <button onClick={onClose} className="min-h-[44px] rounded-xl px-4 text-[#d9d0dd] hover:bg-kitt-surface">Cancel</button>
        <button onClick={save} className="min-h-[44px] rounded-xl bg-kitt-btn px-4 font-semibold text-black">Save</button>
      </div>
    </Dialog>
  );
}
