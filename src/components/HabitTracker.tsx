import { useState, Dispatch, SetStateAction, FormEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, MoreHorizontal, Plus, Check, Leaf, Book, Dumbbell, Moon, Trash2, Award } from 'lucide-react';
import { Habit, LifeCategory } from '../types';

const getTodayWeekIndex = () => (new Date().getDay() + 6) % 7;

interface HabitTrackerProps {
  habits: Habit[];
  setHabits: Dispatch<SetStateAction<Habit[]>>;
  onBack: () => void;
  autoOpenAdd?: boolean;
  onAddDrawerOpened?: () => void;
}

export default function HabitTracker({ habits, setHabits, onBack, autoOpenAdd, onAddDrawerOpened }: HabitTrackerProps) {
  const [activeDayIndex, setActiveDayIndex] = useState(getTodayWeekIndex);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    if (autoOpenAdd) {
      setIsAddOpen(true);
      onAddDrawerOpened?.();
    }
  }, [autoOpenAdd, onAddDrawerOpened]);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitDesc, setNewHabitDesc] = useState('每天 10 分鐘');
  const [newHabitCategory, setNewHabitCategory] = useState<LifeCategory>('mind');
  const [selectedIcon, setSelectedIcon] = useState<'leaf' | 'book' | 'dumbbell' | 'moon'>('leaf');

  const weekdays = ['一', '二', '三', '四', '五', '六', '日'];

  // Toggle custom actions menu
  const [showOptionsId, setShowOptionsId] = useState<string | null>(null);

  // Calculate dynamic weekly completion rate across all habits
  const totalDaysPossible = habits.length * 7;
  const totalDaysCompleted = habits.reduce((acc, habit) => {
    return acc + habit.completedDays.filter(Boolean).length;
  }, 0);
  const completionRate = totalDaysPossible > 0 ? Math.round((totalDaysCompleted / totalDaysPossible) * 100) : 0;

  // Toggle habit for the active day
  const toggleHabitForActiveDay = (habitId: string) => {
    setHabits(prev =>
      prev.map(habit => {
        if (habit.id === habitId) {
          const updatedCompletedDays = [...habit.completedDays];
          const isCompleting = !updatedCompletedDays[activeDayIndex];
          updatedCompletedDays[activeDayIndex] = isCompleting;

          const todayIndex = getTodayWeekIndex();
          let streakChange = 0;
          if (activeDayIndex === todayIndex) {
            streakChange = isCompleting ? 1 : -1;
          }

          return {
            ...habit,
            completedDays: updatedCompletedDays,
            currentStreak: Math.max(0, habit.currentStreak + streakChange),
          };
        }
        return habit;
      })
    );
  };

  // Toggle overall weekday status (completing all habits for that day, or clearing them)
  const toggleAllForDay = (dayIndex: number) => {
    const isDayCompleted = habits.every(h => h.completedDays[dayIndex]);
    setHabits(prev =>
      prev.map(habit => {
        const updatedCompletedDays = [...habit.completedDays];
        updatedCompletedDays[dayIndex] = !isDayCompleted;
        return {
          ...habit,
          completedDays: updatedCompletedDays,
        };
      })
    );
  };

  const handleAddHabitSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: newHabitName,
      description: newHabitDesc,
      frequency: '每天',
      currentStreak: 1,
      completedDays: [false, false, false, false, false, false, false],
      category: newHabitCategory,
    };

    setHabits(prev => [...prev, newHabit]);
    setNewHabitName('');
    setNewHabitDesc('每天 10 分鐘');
    setIsAddOpen(false);
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    setShowOptionsId(null);
  };

  const getHabitIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('冥想') || lower.includes('靜坐') || lower.includes('呼吸') || lower.includes('心')) {
      return <Leaf className="h-5 w-5 text-emerald-600" />;
    }
    if (lower.includes('讀') || lower.includes('閱') || lower.includes('書') || lower.includes('學')) {
      return <Book className="h-5 w-5 text-amber-600" />;
    }
    if (lower.includes('動') || lower.includes('跑') || lower.includes('鍛') || lower.includes('健') || lower.includes('健身')) {
      return <Dumbbell className="h-5 w-5 text-indigo-600" />;
    }
    if (lower.includes('睡') || lower.includes('晚') || lower.includes('夜') || lower.includes('早')) {
      return <Moon className="h-5 w-5 text-purple-600" />;
    }
    return <Award className="h-5 w-5 text-amber-500" />;
  };

  const getHabitBg = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('冥想') || lower.includes('靜坐')) return 'bg-emerald-50';
    if (lower.includes('讀') || lower.includes('閱')) return 'bg-amber-50';
    if (lower.includes('動') || lower.includes('跑') || lower.includes('鍛')) return 'bg-indigo-50';
    if (lower.includes('睡') || lower.includes('晚')) return 'bg-purple-50';
    return 'bg-amber-50/60';
  };

  // Determine if a day has any completed habits
  const isDayFullyCompleted = (dayIdx: number) => {
    if (habits.length === 0) return false;
    return habits.every(habit => habit.completedDays[dayIdx]);
  };

  const isDayPartiallyCompleted = (dayIdx: number) => {
    if (habits.length === 0) return false;
    const completedCount = habits.filter(habit => habit.completedDays[dayIdx]).length;
    return completedCount > 0 && completedCount < habits.length;
  };

  return (
    <div className="bg-zen-beige min-h-screen pb-24 px-6 pt-8 max-w-md mx-auto w-full flex flex-col font-sans select-none relative">
      {/* Top Bar Navigation */}
      <header className="flex items-center justify-between mb-8">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回首頁"
          className="min-h-11 min-w-11 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold tracking-wide text-zen-dark">習慣養成</h2>
        <button
          onClick={() => setShowOptionsId(prev => (prev === 'all' ? null : 'all'))}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </header>

      {/* Global Weekly Progress Ring */}
      <section className="flex flex-col items-center justify-center mb-8 bg-white/40 p-6 rounded-3xl border border-white/60">
        <div className="relative w-44 h-44 flex items-center justify-center">
          {/* Circular Progress Ring SVG */}
          <svg className="w-full h-full transform -rotate-90">
            {/* Background Track */}
            <circle
              cx="88"
              cy="88"
              r="76"
              stroke="#EBE4D8"
              strokeWidth="11"
              fill="transparent"
              className="opacity-70"
            />
            {/* Colored Progress Ring */}
            <motion.circle
              cx="88"
              cy="88"
              r="76"
              stroke="#3D4436"
              strokeWidth="11"
              fill="transparent"
              strokeDasharray={477.5}
              initial={{ strokeDashoffset: 477.5 }}
              animate={{ strokeDashoffset: 477.5 - (477.5 * completionRate) / 100 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          {/* Inner Text */}
          <div className="absolute text-center flex flex-col items-center">
            <span className="text-4xl font-semibold text-zen-dark font-mono leading-none">
              {completionRate}%
            </span>
            <span className="text-xs text-gray-500 mt-2 font-medium tracking-wide">
              本週完成度
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-5 font-light tracking-wide italic">
          「持之以恆，改變正在發生。」
        </p>
      </section>

      {/* 7-Day Interactive Tracker Row */}
      <section className="mb-8">
        <div className="grid grid-cols-7 gap-1">
          {weekdays.map((day, idx) => {
            const isFull = isDayFullyCompleted(idx);
            const isPartial = isDayPartiallyCompleted(idx);
            const isActive = activeDayIndex === idx;

            return (
              <div key={day} className="flex flex-col items-center">
                <span className="text-[10px] text-gray-400 font-medium mb-2">{day}</span>
                <button
                  onClick={() => setActiveDayIndex(idx)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                    isFull
                      ? 'bg-zen-dark border-zen-dark text-white'
                      : isPartial
                      ? 'bg-zen-dark/25 border-zen-dark text-zen-dark'
                      : 'bg-white border-gray-200 hover:border-zen-dark'
                  } ${isActive ? 'ring-2 ring-offset-2 ring-zen-dark scale-105' : ''}`}
                >
                  {isFull ? (
                    <Check className="h-4.5 w-4.5 stroke-[3px]" />
                  ) : isPartial ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-zen-dark" />
                  ) : (
                    <span className="text-xs font-mono text-gray-400">{idx + 1}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <div className="text-center mt-3">
          <span className="text-[11px] text-gray-500 font-medium tracking-wider">
            正在查看：星期{weekdays[activeDayIndex]} 的習慣進度 (點擊上方圓圈切換)
          </span>
        </div>
      </section>

      {/* Habits List Section */}
      <section className="flex-grow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold tracking-wider text-zen-dark">我的習慣</h3>
          <button
            onClick={() => setIsAddOpen(true)}
            className="text-xs text-gray-500 hover:text-zen-dark font-medium transition-colors flex items-center space-x-0.5"
          >
            <span>新增習慣</span>
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {habits.length === 0 ? (
              <div className="bg-white/40 border border-dashed border-zen-circle rounded-2xl p-8 text-center">
                <p className="text-sm text-gray-400">目前沒有習慣，開始建立第一個好習慣吧！</p>
                <button
                  onClick={() => setIsAddOpen(true)}
                  className="mt-3 text-xs bg-zen-dark text-white py-1.5 px-3.5 rounded-full hover:bg-opacity-90 transition-all font-medium"
                >
                  新增習慣 +
                </button>
              </div>
            ) : (
              habits.map(habit => {
                const isCompletedToday = habit.completedDays[activeDayIndex];

                return (
                  <motion.div
                    key={habit.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`bg-white rounded-2xl p-4 border shadow-[0_4px_12px_rgba(0,0,0,0.01)] flex items-center justify-between transition-all duration-300 ${
                      isCompletedToday ? 'border-zen-circle bg-white/75' : 'border-white'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 flex-grow">
                      {/* Checkbox */}
                      <button
                        onClick={() => toggleHabitForActiveDay(habit.id)}
                        className={`w-6.5 h-6.5 rounded-full border flex items-center justify-center transition-all ${
                          isCompletedToday
                            ? 'bg-zen-dark border-zen-dark text-white'
                            : 'border-gray-200 hover:border-zen-dark bg-transparent'
                        }`}
                      >
                        {isCompletedToday && <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                      </button>

                      {/* Icon */}
                      <div className={`p-2.5 rounded-full ${getHabitBg(habit.name)} shrink-0`}>
                        {getHabitIcon(habit.name)}
                      </div>

                      {/* Info text */}
                      <div className="flex-grow">
                        <span
                          className={`text-sm block transition-all tracking-wide ${
                            isCompletedToday ? 'line-through text-gray-400' : 'text-zen-dark font-medium'
                          }`}
                        >
                          {habit.name}
                        </span>
                        <span className="text-[11px] text-gray-400 mt-0.5 block tracking-wide">
                          {habit.description}
                        </span>
                      </div>
                    </div>

                    {/* Streak Badge / Delete */}
                    <div className="flex items-center space-x-2 pl-3">
                      <div className="text-right">
                        <span className="text-xs font-semibold text-zen-dark font-mono block">
                          {habit.currentStreak} 天
                        </span>
                        <span className="text-[10px] text-gray-400 block tracking-wider">連續</span>
                      </div>
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="刪除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Quick menu options modal */}
      <AnimatePresence>
        {showOptionsId === 'all' && (
          <>
            <div
              onClick={() => setShowOptionsId(null)}
              className="fixed inset-0 bg-black/10 z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute right-6 top-16 bg-white border border-zen-circle rounded-2xl shadow-xl py-2 w-48 z-50 text-left"
            >
              <button
                onClick={() => {
                  toggleAllForDay(activeDayIndex);
                  setShowOptionsId(null);
                }}
                className="w-full text-left px-4 py-2.5 text-xs text-zen-dark hover:bg-zen-beige/40 transition-colors"
              >
                切換全選/全清此日
              </button>
              <button
                onClick={() => {
                  setHabits([]);
                  setShowOptionsId(null);
                }}
                className="w-full text-left px-4 py-2.5 text-xs text-red-500 hover:bg-red-50 transition-colors"
              >
                清除所有習慣
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Habit Sliding Overlay */}
      <AnimatePresence>
        {isAddOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-zen-beige border-t border-zen-circle rounded-t-3xl shadow-2xl p-8 z-50"
            >
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />
              
              <h3 className="text-xl font-semibold text-zen-dark tracking-wide mb-6 text-center">
                建立新習慣
              </h3>

              <form onSubmit={handleAddHabitSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-1.5 block">習慣名稱</label>
                  <input
                    type="text"
                    required
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    placeholder="例如：晨間冥想、閱讀書籍..."
                    className="w-full px-4 py-3 bg-white border-0 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-1.5 block">頻率與目標</label>
                  <input
                    type="text"
                    value={newHabitDesc}
                    onChange={(e) => setNewHabitDesc(e.target.value)}
                    placeholder="例如：每天 10 分鐘、每週 4 次..."
                    className="w-full px-4 py-3 bg-white border-0 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-2 block">分類歸屬</label>
                  <div className="grid grid-cols-4 gap-2">
                    {([
                      { key: 'mind', label: '身心' },
                      { key: 'relationships', label: '關係' },
                      { key: 'growth', label: '成長' },
                      { key: 'finance', label: '財務' },
                    ] as const satisfies ReadonlyArray<{ key: LifeCategory; label: string }>).map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setNewHabitCategory(cat.key)}
                        className={`py-2 px-1 rounded-xl text-xs border text-center font-medium transition-all ${
                          newHabitCategory === cat.key
                            ? 'bg-zen-dark border-zen-dark text-white'
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 w-full mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-500 font-medium tracking-wide text-sm hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-zen-dark text-white rounded-xl font-medium tracking-wide text-sm hover:bg-opacity-90 transition-colors"
                  >
                    確認新增
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
