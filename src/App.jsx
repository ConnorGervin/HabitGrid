import { useEffect, useState, useSyncExternalStore } from 'react';
import { getDoc, subscribe, visibleHabits, visibleTodos, activeHabits, addHabit } from './lib/store';
import { startSync, subscribeStatus, getStatus } from './lib/sync';
import { refreshReminderDevice } from './lib/push';
import { mondayOf, addDays, formatWeekRange, startOfMonth, formatMonth } from './lib/dates';
import WeekGrid from './components/WeekGrid';
import MonthView from './components/MonthView';
import YearView from './components/YearView';
import StatisticsView from './components/StatisticsView';
import TodoPanel from './components/TodoPanel';
import HabitEditor from './components/HabitEditor';
import SettingsDialog from './components/SettingsDialog';
import ManageHabits from './components/ManageHabits';
import EmptyState from './components/EmptyState';
import Toaster from './components/Toaster';
import TabBar from './components/TabBar';
import KittScanner from './components/KittScanner';
import SyncStatusLine from './components/SyncStatusLine';

const NAV_BUTTON = 'kitt-btn-outline min-h-[44px] min-w-[44px] px-0 text-lg';
const HEX = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';

// Each tab's title: the first word is white, the second is red with a glow.
const TITLES = { week: ['Week', 'grid'], month: ['Month', 'view'], year: ['Year', 'map'], todo: ['To do', 'list'], stats: ['Stats', 'panel'] };

export default function App() {
  const doc = useSyncExternalStore(subscribe, getDoc);
  const status = useSyncExternalStore(subscribeStatus, getStatus);
  const [tab, setTab] = useState('week');
  const [monday, setMonday] = useState(() => mondayOf(new Date()));
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [editing, setEditing] = useState(null); // null | { habit? } – habit undefined means "new"
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  // The group filter is shared by Week, Month and Year. It resets to "all" on reload.
  const [groupFilter, setGroupFilter] = useState('all');

  useEffect(() => {
    startSync();
    refreshReminderDevice();
  }, []);

  const now = new Date();
  const thisWeek = monday.getTime() === mondayOf(now).getTime();
  const thisMonth = month.getTime() === startOfMonth(now).getTime();
  const habitsVisible = visibleHabits(doc).length;
  const archivedCount = activeHabits(doc).filter((h) => h.archived).length;
  // Days with a completed tick on a habit you can still see (not deleted or archived).
  const visibleIds = new Set(visibleHabits(doc).map((h) => h.id));
  const tracked = new Set(doc.checks.filter((c) => c.done && visibleIds.has(c.habit)).map((c) => c.date)).size;
  const todos = visibleTodos(doc);
  const openTodos = todos.filter((t) => !t.done).length;
  const doneTodos = todos.length - openTodos;
  const showNav = tab === 'week' || tab === 'month';
  const isCurrent = tab === 'month' ? thisMonth : thisWeek;

  const back = () =>
    tab === 'month'
      ? setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
      : setMonday((m) => addDays(m, -7));
  const forward = () =>
    tab === 'month'
      ? setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
      : setMonday((m) => addDays(m, 7));
  const jumpToToday = () => {
    setMonday(mondayOf(now));
    setMonth(startOfMonth(now));
  };

  const onTab = (id) => {
    if (id === 'settings') return setSettingsOpen(true);
    setTab(id);
  };

  const suggest = (name, color) => addHabit({ name, color, reminder: { enabled: false, time: '08:00' } });

  const eyebrow = {
    week: `// ${formatWeekRange(monday)}`,
    month: `// ${formatMonth(month)}`,
    year: `// ${now.getFullYear()} · ${habitsVisible} ${habitsVisible === 1 ? 'habit' : 'habits'}`,
    todo: `// ${openTodos} open · ${doneTodos} done`,
    stats: `// ${now.getFullYear()} overview`,
  }[tab];

  return (
    <>
      <div className="kitt-topbar" aria-hidden="true" />
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-32 pt-[max(1.25rem,env(safe-area-inset-top))] md:max-w-[960px] md:px-8 xl:max-w-[1100px]">
        <header className="flex items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-3">
            <div className="kitt-glow-wrap">
              <span
                className="grid h-9 w-8 place-items-center bg-gradient-to-br from-[#ff5858] to-[#a00a26]"
                style={{ clipPath: HEX }}
                aria-hidden="true"
              >
                <span className="h-2 w-2 rounded-full bg-white/90" />
              </span>
            </div>
            <div className="leading-none">
              <div className="font-display text-[17px] font-bold tracking-[0.14em] text-white">HABITGRID</div>
              <div className="kitt-eyebrow mt-1 whitespace-nowrap text-[10px] tracking-[0.22em]">Personal tracker</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setEditing({})} className="kitt-btn-red min-h-[44px] px-3" aria-label="New habit">
              <span aria-hidden="true" className="text-base leading-none">+</span> New
            </button>
          </div>
        </header>
        <KittScanner className="mb-6" />

        {tab === 'stats' ? (
          <button onClick={() => setTab('year')} className="mb-3 flex min-h-[44px] items-center gap-2 self-start font-display text-[12px] uppercase tracking-[0.14em] text-kitt-red">
            <span aria-hidden="true" className="text-lg leading-none">‹</span> Back to year
          </button>
        ) : null}

        <section aria-label="Page title" className="mb-6">
          <p className="kitt-eyebrow mb-2">{eyebrow}</p>
          <div className="flex min-h-[44px] items-center justify-between gap-3">
            <h1 className="font-display text-[34px] font-bold uppercase leading-none tracking-[0.04em] text-white">
              {TITLES[tab][0]} <span className="text-kitt-red kitt-glow">{TITLES[tab][1]}</span>
            </h1>
            {tab === 'year' && (
              <button onClick={() => setTab('stats')} className="kitt-btn-outline min-h-[44px] min-w-[44px] shrink-0 px-0" aria-label="Statistics">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 20V11M12 20V5M18 20v-7" />
                </svg>
              </button>
            )}
          </div>
          <SyncStatusLine status={status} />
        </section>

        {status.state === 'error' && (
          <p className="mb-4 border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-300">{status.message}</p>
        )}

        {showNav && (
          <nav className="mb-5 flex items-center justify-between gap-3" aria-label={tab === 'week' ? 'Week' : 'Month'}>
            <button onClick={back} className={NAV_BUTTON} aria-label={tab === 'week' ? 'Previous week' : 'Previous month'}>‹</button>
            <div className="text-center">
              <div className="font-display text-[15px] font-medium tabular-nums tracking-[0.06em] text-white">
                {tab === 'week' ? formatWeekRange(monday) : formatMonth(month)}
              </div>
              {!isCurrent && (
                <button onClick={jumpToToday} className="min-h-[44px] font-display text-[11px] uppercase tracking-[0.14em] text-kitt-red">
                  {tab === 'week' ? 'Back to this week' : 'Back to this month'}
                </button>
              )}
            </div>
            <button
              onClick={forward}
              disabled={isCurrent && tab === 'week'}
              className={NAV_BUTTON}
              aria-label={tab === 'week' ? 'Next week' : 'Next month'}
            >
              ›
            </button>
          </nav>
        )}

        <main className="flex-1">
          {tab === 'week' && (
            <>
              {habitsVisible === 0 ? (
                <EmptyState onAdd={() => setEditing({})} onSuggest={suggest} />
              ) : (
                <WeekGrid doc={doc} monday={monday} onEdit={(habit) => setEditing({ habit })} groupFilter={groupFilter} onGroupFilter={setGroupFilter} />
              )}
              <p className="mt-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-kitt-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-kitt-red kitt-glow-box" aria-hidden="true" />
                System online · {habitsVisible} {habitsVisible === 1 ? 'habit' : 'habits'} · {tracked} {tracked === 1 ? 'day' : 'days'} tracked
              </p>
            </>
          )}

          {tab === 'todo' && <TodoPanel doc={doc} heading={false} />}

          {tab !== 'week' && tab !== 'stats' && tab !== 'todo' && habitsVisible === 0 && (
            <p className="py-16 text-center text-[#d9d0dd]">No habits yet. Use New to create your first one.</p>
          )}
          {tab === 'month' && habitsVisible > 0 && <MonthView doc={doc} month={month} groupFilter={groupFilter} onGroupFilter={setGroupFilter} />}
          {tab === 'year' && habitsVisible > 0 && <YearView doc={doc} year={now.getFullYear()} groupFilter={groupFilter} onGroupFilter={setGroupFilter} />}
          {tab === 'stats' && <StatisticsView doc={doc} />}

          {archivedCount > 0 && tab !== 'stats' && tab !== 'todo' && (
            <button onClick={() => setManageOpen(true)} className="kitt-btn-outline mt-6 min-h-[44px] w-full text-[12px]">
              Archived habits ({archivedCount})
            </button>
          )}
        </main>

        <TabBar active={tab === 'stats' ? 'year' : tab} onChange={onTab} badge={openTodos} />
        <Toaster />

        {editing && <HabitEditor habit={editing.habit} onClose={() => setEditing(null)} />}
        {settingsOpen && (
          <SettingsDialog
            onClose={() => setSettingsOpen(false)}
            onManageHabits={() => {
              setSettingsOpen(false);
              setManageOpen(true);
            }}
          />
        )}
        {manageOpen && <ManageHabits onClose={() => setManageOpen(false)} />}
      </div>
    </>
  );
}
