// Bottom navigation: Month, Week, Year and Settings. Same width as the content at every size.
const TABS = [
  { id: 'month', label: 'Month', icon: <path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4" /> },
  { id: 'week', label: 'Week', icon: <path d="M4 6h16M4 12h16M4 18h16" /> },
  { id: 'year', label: 'Year', icon: <path d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z" /> },
  { id: 'settings', label: 'Settings', icon: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></> },
];

export default function TabBar({ active, onChange }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-black/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <ul className="mx-auto flex max-w-md justify-around md:max-w-[960px] xl:max-w-[1100px]">
        {TABS.map((t) => {
          const on = active === t.id;
          return (
            <li key={t.id}>
              <button
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-[48px] min-w-[4.5rem] flex-col items-center justify-center gap-1 px-3 py-2 text-xs font-medium ${on ? 'text-[#8cc63f]' : 'text-[#8e8e93]'}`}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
