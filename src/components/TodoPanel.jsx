import { useState } from 'react';
import { addTodo, editTodo, toggleTodo, visibleTodos } from '../lib/store';
import { removeTodo } from '../lib/actions';

// A single running to-do list, shown under the week grid. Open items first, then done ones.
export default function TodoPanel({ doc }) {
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const items = [...visibleTodos(doc)].sort(
    (a, b) => Number(a.done) - Number(b.done) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  );

  const add = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addTodo(draft);
    setDraft('');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const finishEdit = (item) => {
    if (editingId !== item.id) return;
    if (editText.trim() && editText.trim() !== item.text) editTodo(item.id, editText);
    setEditingId(null);
  };

  return (
    <section aria-labelledby="todo-heading" className="space-y-3">
      <h2 id="todo-heading" className="text-sm font-semibold text-white">To do</h2>

      <form onSubmit={add} className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={200}
          placeholder="Add a to-do"
          aria-label="Add a to-do"
          className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-[#2c2c2e] bg-[#1c1c1e] px-3 outline-none focus:border-[#34c759]"
        />
        <button type="submit" disabled={!draft.trim()} className="min-h-[44px] rounded-xl bg-[#34c759] px-4 font-semibold text-black disabled:opacity-40">
          Add
        </button>
      </form>

      {items.length === 0 ? (
        <p className="py-2 text-sm text-[#c7c7cc]">Nothing to do yet. Add a to-do above.</p>
      ) : (
        <ul className="divide-y divide-white/[0.07] rounded-2xl border border-white/[0.07] bg-[#0b0b0b]">
          {items.map((item) => (
            <li key={item.id} className="flex min-h-[44px] items-center gap-2 px-2">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleTodo(item.id)}
                aria-label={`Done: ${item.text}`}
                className="h-6 w-6 shrink-0 accent-[#34c759]"
              />
              {editingId === item.id ? (
                <input
                  autoFocus
                  value={editText}
                  maxLength={200}
                  aria-label="Edit to-do"
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={() => finishEdit(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') finishEdit(item);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="min-h-[44px] min-w-0 flex-1 bg-transparent outline-none focus:underline"
                />
              ) : (
                <button
                  onClick={() => startEdit(item)}
                  className={`min-h-[44px] min-w-0 flex-1 truncate text-left ${item.done ? 'text-[#8e8e93] line-through' : 'text-white'}`}
                  title="Tap to edit"
                >
                  {item.text}
                </button>
              )}
              <button
                onClick={() => removeTodo(item)}
                aria-label={`Delete ${item.text}`}
                className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center text-[#8e8e93] hover:text-red-400"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
