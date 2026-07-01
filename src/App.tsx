import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Award, Activity } from 'lucide-react';

import AuthGate from './components/AuthGate';
import Navbar from './components/Navbar';
import HomeDashboard from './components/HomeDashboard';
import RuneTrend from './components/RuneTrend';
import HabitTracker from './components/HabitTracker';
import GoalPlanning from './components/GoalPlanning';

import { Habit, Goal, Task, LifeBalance, Quote } from './types';
import { INITIAL_QUOTES } from './data/quotes';
import { clearSession, getSession, type AuthUser } from './lib/authSession';
import { STORAGE_KEYS } from './lib/storageKeys';
import { useUserLocalStorage } from './hooks/useUserLocalStorage';

const DEFAULT_TASKS: Task[] = [
  { id: 't1', text: '晨間冥想', time: '07:30', completed: false, category: 'mind' },
  { id: 't2', text: '專案提案準備', time: '10:00', completed: true, category: 'growth' },
  { id: 't3', text: '運動鍛鍊', time: '18:30', completed: false, category: 'mind' },
];

const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', name: '晨間冥想', description: '每天 10 分鐘', frequency: '每天', currentStreak: 12, completedDays: [true, true, true, false, false, false, false], category: 'mind' },
  { id: 'h2', name: '閱讀', description: '每天 20 分鐘', frequency: '每天', currentStreak: 8, completedDays: [true, true, true, false, false, false, false], category: 'growth' },
  { id: 'h3', name: '運動', description: '每週 4 次', frequency: '每週', currentStreak: 6, completedDays: [true, true, true, false, false, false, false], category: 'growth' },
  { id: 'h4', name: '早睡', description: '23:00 前入睡', frequency: '每天', currentStreak: 5, completedDays: [true, true, false, false, false, false, false], category: 'mind' },
];

const DEFAULT_GOALS: Goal[] = [
  { id: 'g1', name: '學習新技能', description: '設計能力進階', progress: 75, icon: 'book', category: 'growth' },
  { id: 'g2', name: '健康生活', description: '規律運動與飲食', progress: 60, icon: 'heart', category: 'mind' },
  { id: 'g3', name: '財務成長', description: '建立被動收入', progress: 40, icon: 'money', category: 'finance' },
  { id: 'g4', name: '旅行體驗', description: '探索世界', progress: 25, icon: 'plane', category: 'relationships' },
];

const DEFAULT_BALANCE: LifeBalance = {
  mind: 8.2,
  relationships: 7.6,
  growth: 8.9,
  finance: 7.4,
};

type PendingAction = 'add-habit' | 'add-goal' | null;

interface AuthenticatedAppProps {
  user: AuthUser;
  onLogout: () => void;
}

function AuthenticatedApp({ user, onLogout }: AuthenticatedAppProps) {
  const [currentTab, setCurrentTab] = useUserLocalStorage(user.email, STORAGE_KEYS.CURRENT_TAB, 'home');
  const [tasks, setTasks] = useUserLocalStorage<Task[]>(user.email, STORAGE_KEYS.TASKS, DEFAULT_TASKS);
  const [habits, setHabits] = useUserLocalStorage<Habit[]>(user.email, STORAGE_KEYS.HABITS, DEFAULT_HABITS);
  const [goals, setGoals] = useUserLocalStorage<Goal[]>(user.email, STORAGE_KEYS.GOALS, DEFAULT_GOALS);
  const [balance, setBalance] = useUserLocalStorage<LifeBalance>(user.email, STORAGE_KEYS.BALANCE, DEFAULT_BALANCE);
  const [quotes, setQuotes] = useUserLocalStorage<Quote[]>(user.email, STORAGE_KEYS.QUOTES, INITIAL_QUOTES, (raw) => {
    const parsed = JSON.parse(raw) as Quote[];
    return Array.isArray(parsed) && parsed.length >= 50 ? parsed : null;
  });

  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [quickTaskText, setQuickTaskText] = useState('');
  const [quickTaskCategory, setQuickTaskCategory] = useState<'mind' | 'relationships' | 'growth' | 'finance'>('mind');
  const [quickTaskTime, setQuickTaskTime] = useState('08:00');

  const handleQuickTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickTaskText.trim()) return;

    setTasks((prev) => [
      {
        id: Date.now().toString(),
        text: quickTaskText,
        time: quickTaskTime,
        completed: false,
        category: quickTaskCategory,
      },
      ...prev,
    ]);
    setQuickTaskText('');
    setIsPlusMenuOpen(false);
    setCurrentTab('home');
  };

  const navigateToTabAndAction = (tabId: string, action?: PendingAction) => {
    setIsPlusMenuOpen(false);
    if (action) setPendingAction(action);
    setCurrentTab(tabId);
  };

  const handleLogout = () => {
    clearSession();
    onLogout();
  };

  return (
    <div className="bg-[#EBE4D8] min-h-screen flex items-center justify-center font-sans antialiased text-zen-text">
      <div className="w-full max-w-md min-h-screen bg-zen-beige shadow-2xl relative overflow-hidden flex flex-col">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="flex-grow w-full flex flex-col"
        >
          <div className="flex-grow w-full overflow-y-auto pb-20">
            <AnimatePresence mode="wait">
              {currentTab === 'home' && (
                <motion.div
                  key="home-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  <HomeDashboard
                    user={user}
                    onLogout={handleLogout}
                    tasks={tasks}
                    setTasks={setTasks}
                    balance={balance}
                    setBalance={setBalance}
                    quotes={quotes}
                    setQuotes={setQuotes}
                    onAddTaskClick={() => setIsPlusMenuOpen(true)}
                    onExploreTrend={() => setCurrentTab('explore')}
                  />
                </motion.div>
              )}

              {currentTab === 'explore' && (
                <motion.div
                  key="explore-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  <RuneTrend onBack={() => setCurrentTab('home')} />
                </motion.div>
              )}

              {currentTab === 'journal' && (
                <motion.div
                  key="journal-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  <HabitTracker
                    habits={habits}
                    setHabits={setHabits}
                    onBack={() => setCurrentTab('home')}
                    autoOpenAdd={pendingAction === 'add-habit'}
                    onAddDrawerOpened={() => setPendingAction(null)}
                  />
                </motion.div>
              )}

              {currentTab === 'profile' && (
                <motion.div
                  key="profile-tab"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  <GoalPlanning
                    goals={goals}
                    setGoals={setGoals}
                    onBack={() => setCurrentTab('home')}
                    autoOpenAdd={pendingAction === 'add-goal'}
                    onAddDrawerOpened={() => setPendingAction(null)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Navbar
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            onPlusClick={() => setIsPlusMenuOpen(true)}
          />
        </motion.div>

        <AnimatePresence>
          {isPlusMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsPlusMenuOpen(false)}
                className="fixed inset-0 bg-black z-40"
              />

              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-zen-beige rounded-t-3xl shadow-2xl p-8 z-50 border-t border-zen-circle"
              >
                <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />

                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-zen-dark tracking-wide">新增至 LOC</h3>
                  <button
                    type="button"
                    onClick={() => setIsPlusMenuOpen(false)}
                    aria-label="關閉新增選單"
                    className="min-h-11 min-w-11 p-1.5 rounded-full hover:bg-zen-circle/40 text-gray-400 hover:text-zen-dark transition-colors flex items-center justify-center"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    type="button"
                    onClick={() => navigateToTabAndAction('journal', 'add-habit')}
                    className="flex flex-col items-center justify-center p-4 bg-white hover:bg-zen-circle/20 border border-white hover:border-zen-circle rounded-2xl transition-all"
                  >
                    <Activity className="h-6 w-6 text-emerald-600 mb-2" />
                    <span className="text-xs font-semibold text-zen-dark">新增日常習慣</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">自律與堅持的累積</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToTabAndAction('profile', 'add-goal')}
                    className="flex flex-col items-center justify-center p-4 bg-white hover:bg-zen-circle/20 border border-white hover:border-zen-circle rounded-2xl transition-all"
                  >
                    <Award className="h-6 w-6 text-amber-600 mb-2" />
                    <span className="text-xs font-semibold text-zen-dark">新增年度目標</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">成就更好的自己</span>
                  </button>
                </div>

                <form onSubmit={handleQuickTaskSubmit} className="space-y-4 border-t border-zen-circle pt-5">
                  <span className="text-xs text-gray-400 font-bold tracking-wider">快速新增今日重點任務</span>

                  <input
                    type="text"
                    required
                    value={quickTaskText}
                    onChange={(e) => setQuickTaskText(e.target.value)}
                    placeholder="想專注完成的任務..."
                    aria-label="任務內容"
                    className="w-full px-4 py-3 bg-white border-0 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark text-xs shadow-inner placeholder-gray-400"
                  />

                  <div className="flex space-x-3 items-center">
                    <input
                      type="time"
                      value={quickTaskTime}
                      onChange={(e) => setQuickTaskTime(e.target.value)}
                      aria-label="任務時間"
                      className="flex-grow px-4 py-2 bg-white border-0 rounded-xl text-zen-dark text-xs focus:ring-2 focus:ring-zen-dark text-center font-mono cursor-pointer"
                    />

                    <div className="flex space-x-1">
                      {[
                        { key: 'mind', label: '身心' },
                        { key: 'growth', label: '成長' },
                      ].map((cat) => (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => setQuickTaskCategory(cat.key as typeof quickTaskCategory)}
                          className={`py-2 px-3.5 rounded-xl text-[10px] font-bold border transition-all ${
                            quickTaskCategory === cat.key
                              ? 'bg-zen-dark border-zen-dark text-white'
                              : 'bg-white border-gray-100 text-gray-500'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-zen-dark text-white py-3 rounded-xl font-medium text-xs tracking-wider hover:bg-opacity-90 active:scale-98 transition-all shadow-md flex items-center justify-center space-x-1"
                  >
                    <span>發佈任務</span>
                    <Check className="h-4 w-4" />
                  </button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getSession());

  if (!user) {
    return (
      <div className="bg-[#EBE4D8] min-h-screen flex items-center justify-center font-sans antialiased text-zen-text">
        <div className="w-full max-w-md min-h-screen bg-zen-beige shadow-2xl relative overflow-hidden">
          <AuthGate onAuthenticated={setUser} />
        </div>
      </div>
    );
  }

  return <AuthenticatedApp key={user.email} user={user} onLogout={() => setUser(null)} />;
}
