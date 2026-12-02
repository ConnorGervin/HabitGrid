import { useEffect, useRef, useState } from 'react';
import { getDoc, setNote } from '../lib/store';

const SAVE_DELAY_MS = 400;

// One plain-text notepad shown under the weekly grid.
// Typing stays local until a short pause (or leaving the box), so the app never saves a
// half-typed word for every keystroke. Changes from other devices only fill the box while
// it isn't focused, so they never overwrite what you're typing.
export default function NotesPanel({ note }) {
  const [text, setText] = useState(note.text);
  const [pending, setPending] = useState(false);
  const focused = useRef(false);
  const timer = useRef(null);
  const latest = useRef(text);

  useEffect(() => {
    if (!focused.current && !pending) setText(note.text);
  }, [note.text, pending]);

  const save = () => {
    if (latest.current !== getDoc().notes.text) setNote(latest.current);
  };

  const flush = () => {
    clearTimeout(timer.current);
    timer.current = null;
    save();
    setPending(false);
  };

  // Save anything still pending if the panel goes away.
  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current);
      save();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onChange = (e) => {
    latest.current = e.target.value;
    setText(e.target.value);
    setPending(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  return (
    <section className="mt-8" aria-label="Notes for this week">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Notes for this week</h2>
        <span className="text-xs text-[#94a3b8]" role="status">{pending ? 'Saving…' : 'Saved'}</span>
      </div>
      <textarea
        value={text}
        onChange={onChange}
        onFocus={() => { focused.current = true; }}
        onBlur={() => { focused.current = false; flush(); }}
        maxLength={20000}
        rows={6}
        placeholder="Jot down anything…"
        className="w-full resize-y rounded-lg border border-slate-300 bg-transparent p-3 text-sm leading-relaxed outline-none focus:border-emerald-500 dark:border-slate-700"
      />
    </section>
  );
}
