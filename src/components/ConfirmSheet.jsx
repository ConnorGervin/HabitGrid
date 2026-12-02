import { useState } from 'react';
import Dialog from './Dialog';

// In-app confirmation. If `typeToConfirm` is set, the user must type that word first.
export default function ConfirmSheet({ title, message, confirmLabel, onConfirm, onCancel, typeToConfirm }) {
  const [typed, setTyped] = useState('');
  const ready = !typeToConfirm || typed === typeToConfirm;

  return (
    <Dialog title={title} onClose={onCancel}>
      <div className="space-y-4">
        <p className="text-sm text-[#c7c7cc]">{message}</p>
        {typeToConfirm && (
          <label className="block">
            <span className="mb-1 block text-sm">
              Type <strong>{typeToConfirm}</strong> to confirm
            </span>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              className="w-full rounded-xl border border-[#2c2c2e] bg-[#1c1c1e] px-3 py-2.5 outline-none focus:border-[#34c759]"
            />
          </label>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onCancel} className="min-h-[44px] rounded-xl px-4 text-[#c7c7cc] hover:bg-[#1c1c1e]">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={!ready}
            className="min-h-[44px] rounded-xl bg-red-500 px-4 font-semibold text-white disabled:opacity-40"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
