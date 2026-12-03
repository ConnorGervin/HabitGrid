import { useEffect, useState, useSyncExternalStore } from 'react';
import { getDoc, subscribe, visibleHabits, activeHabits, addHabit } from './lib/store';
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

const NAV_BUTTON = 'grid min-h-[44px] min-w-[44px] place-items-center rounded-lg text-2xl text-[#d9d0dd] hover:text-white disabled:opacity-30';

export default function App() {
  const doc = useSyncExternalStore(subscribe, getDoc);
  const status = useSyncExternalStore(subscribeStatus, getStatus);
  const [tab, setTab] = useState('week');
  const [monday, setMonday] = useState(() => mondayOf(new Date()));
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [editing, setEditing] = useState(null); // null | { habit? } – habit undefined means "new"
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);

  useEffect(() => {
    startSync();
    refreshReminderDevice();
  }, []);

  const now = new Date();
  const thisWeek = monday.getTime() === mondayOf(now).getTime();
  const thisMonth = month.getTime() === startOfMonth(now).getTime();
  const habitsVisible = visibleHabits(doc).length;
  const archivedCount = activeHabits(doc).filter((h) => h.archived).length;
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

  const titles = { week: 'Week', month: 'Month', year: 'Year', stats: 'Statistics' };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))] font-body md:max-w-[960px] md:px-8 xl:max-w-[1100px]">
      <header className="flex items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2">
          {tab === 'stats' && (
            <button onClick={() => setTab('year')} className="grid min-h-[44px] min-w-[44px] place-items-center text-2xl leading-none text-kitt-red" aria-label="Back to Year">
              ‹
            </button>
          )}
          <h1 className="text-[34px] font-semibold leading-none tracking-tight text-white">{titles[tab]}</h1>
        </div>

        <div className="flex items-center gap-1">
          {tab === 'year' && (
            <button onClick={() => setTab('stats')} className="grid min-h-[44px] min-w-[44px] place-items-center text-kitt-muted hover:text-white" aria-label="Statistics">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <path d="M6 20V11M12 20V5M18 20v-7" />
              </svg>
            </button>
          )}
          <button onClick={() => setEditing({})} className="grid min-h-[44px] min-w-[44px] place-items-center text-kitt-muted hover:text-white" aria-label="New habit">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M12 7.5v9M7.5 12h9" />
            </svg>
          </button>
        </div>
      </header>
      <div className="kitt-scanner mb-4" aria-hidden="true" />

      {status.state === 'error' && (
        <p className="mb-3 rounded-2xl bg-red-950/50 p-3 text-sm text-red-300">{status.message}</p>
      )}

      {showNav && (
        <nav className="mb-4 flex items-center justify-between" aria-label={tab === 'week' ? 'Week' : 'Month'}>
          <button onClick={back} className={NAV_BUTTON} aria-label={tab === 'week' ? 'Previous week' : 'Previous month'}>‹</button>
          <div className="text-center">
            <div className="text-[15px] font-medium tabular-nums text-white">
              {tab === 'week' ? formatWeekRange(monday) : formatMonth(month)}
            </div>
            {!isCurrent && (
              <button onClick={jumpToToday} className="min-h-[44px] text-sm text-kitt-red">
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
              <WeekGrid doc={doc} monday={monday} onEdit={(habit) => setEditing({ habit })} />
            )}
            <div className="mt-8">
              <TodoPanel doc={doc} />
            </div>
          </>
        )}

        {tab !== 'week' && tab !== 'stats' && habitsVisible === 0 && (
          <p className="py-16 text-center text-[#d9d0dd]">No habits yet. Use Add habit to create your first one.</p>
        )}
        {tab === 'month' && habitsVisible > 0 && <MonthView doc={doc} month={month} />}
        {tab === 'year' && habitsVisible > 0 && <YearView doc={doc} year={now.getFullYear()} />}
        {tab === 'stats' && <StatisticsView doc={doc} />}

        {archivedCount > 0 && tab !== 'stats' && (
          <button onClick={() => setManageOpen(true)} className="mt-6 min-h-[44px] w-full rounded-xl text-sm text-[#d9d0dd] hover:bg-white/5">
            Archived habits ({archivedCount})
          </button>
        )}
      </main>

      <TabBar active={tab === 'stats' ? 'year' : tab} onChange={onTab} />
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
  );
}
