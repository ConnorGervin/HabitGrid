// Bottom navigation, as in the reference design.
const TABS = [
  { id: 'month', label: 'Month', icon: <path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4" /> },
  { id: 'week', label: 'Week', icon: <path d="M4 6h16M4 12h16M4 18h16" /> },
  { id: 'year', label: 'Year', icon: <path d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z" /> },
  { id: 'stats', label: 'Statistics', icon: <path d="M6 20V11M12 20V5M18 20v-7" /> },
  { id: 'settings', label: 'Settings', icon: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 12h2M18 12h2M12 4v2M12 18v2" /> },
];

export default function TabBar({ active, onChange }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1c1c1e] bg-black/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-3xl justify-around">
        {TABS.map((t) => {
          const on = active === t.id;
          return (
            <li key={t.id}>
              <button
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`flex min-w-[4.5rem] flex-col items-center gap-1 px-2 py-2.5 text-[11px] ${on ? 'text-[#34c759]' : 'text-[#8e8e93]'}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {t.icon}
                </svg>
                {t.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
