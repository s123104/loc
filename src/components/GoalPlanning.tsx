import { useState, Dispatch, SetStateAction, FormEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Plus, BookOpen, Heart, Landmark, Plane, Trash2 } from 'lucide-react';
import { Goal, LifeCategory } from '../types';
import goalBanner from '../assets/images/goal-mountain-banner.jpg';

interface GoalPlanningProps {
  goals: Goal[];
  setGoals: Dispatch<SetStateAction<Goal[]>>;
  onBack: () => void;
  autoOpenAdd?: boolean;
  onAddDrawerOpened?: () => void;
}

export default function GoalPlanning({ goals, setGoals, onBack, autoOpenAdd, onAddDrawerOpened }: GoalPlanningProps) {
  const currentYear = String(new Date().getFullYear());
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    if (autoOpenAdd) {
      setIsAddOpen(true);
      onAddDrawerOpened?.();
    }
  }, [autoOpenAdd, onAddDrawerOpened]);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [tempProgress, setTempProgress] = useState(50);

  // Form states for new goal
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalDesc, setNewGoalDesc] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState<LifeCategory>('growth');
  const [newGoalProgress, setNewGoalProgress] = useState(10);

  // Dynamic Overall Progress Calculator
  const overallProgress = goals.length > 0
    ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
    : 0;

  const handleAddGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!newGoalName.trim()) return;

    const newGoal: Goal = {
      id: Date.now().toString(),
      name: newGoalName,
      description: newGoalDesc || '設定明確的指標並堅持執行',
      progress: newGoalProgress,
      icon: getCategoryIconName(newGoalCategory),
      category: newGoalCategory,
    };

    setGoals(prev => [...prev, newGoal]);
    setNewGoalName('');
    setNewGoalDesc('');
    setIsAddOpen(false);
  };

  const getCategoryIconName = (category: string) => {
    switch (category) {
      case 'growth': return 'book';
      case 'mind': return 'heart';
      case 'finance': return 'money';
      case 'relationships': return 'plane';
      default: return 'book';
    }
  };

  const deleteGoal = (goalId: string) => {
    setGoals(prev => prev.filter(g => g.id !== goalId));
    setEditingGoal(null);
  };

  const saveGoalProgress = () => {
    if (editingGoal) {
      setGoals(prev =>
        prev.map(g => (g.id === editingGoal.id ? { ...g, progress: tempProgress } : g))
      );
      setEditingGoal(null);
    }
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'book': return <BookOpen className="h-5 w-5 text-amber-600" />;
      case 'heart': return <Heart className="h-5 w-5 text-red-500" />;
      case 'money': return <Landmark className="h-5 w-5 text-emerald-600" />;
      case 'plane': return <Plane className="h-5 w-5 text-blue-500" />;
      default: return <BookOpen className="h-5 w-5 text-gray-500" />;
    }
  };

  const getGoalBg = (category: string) => {
    switch (category) {
      case 'growth': return 'bg-amber-50';
      case 'mind': return 'bg-red-50';
      case 'finance': return 'bg-emerald-50';
      case 'relationships': return 'bg-blue-50';
      default: return 'bg-gray-50';
    }
  };

  return (
    <div className="bg-zen-beige min-h-screen pb-24 px-6 pt-8 max-w-md mx-auto w-full flex flex-col font-sans select-none relative">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回首頁"
          className="min-h-11 min-w-11 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold tracking-wide text-zen-dark">目標規劃</h2>
        <div className="relative">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="appearance-none bg-white text-xs text-gray-600 font-mono py-1.5 pl-3 pr-8 rounded-full border border-zen-circle shadow-sm focus:outline-none focus:ring-1 focus:ring-zen-dark cursor-pointer"
          >
            <option value={currentYear}>{currentYear} 年度</option>
            <option value={String(Number(currentYear) + 1)}>{Number(currentYear) + 1} 年度</option>
          </select>
          <span className="absolute right-3 top-2.5 pointer-events-none text-gray-400 text-[10px]">▼</span>
        </div>
      </header>

      {/* Main Beautiful Banner */}
      <section className="mb-8 relative rounded-3xl overflow-hidden aspect-[16/9] shadow-md group">
        <img
          src={goalBanner}
          alt="年度目標"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent" />

        {/* Content Box */}
        <div className="absolute inset-x-6 bottom-6 flex flex-col justify-end text-white">
          <h3 className="text-lg font-bold tracking-widest text-white mb-4">
            成為更好的自己
          </h3>

          {/* Dynamic Progress indicator */}
          <div className="flex items-center justify-between text-xs text-gray-300 font-mono mb-2">
            <span>年度目標整體完成度</span>
            <span className="font-semibold text-white">{overallProgress}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallProgress}%` }}
              transition={{ duration: 1 }}
              className="bg-white h-full rounded-full"
            />
          </div>
        </div>
      </section>

      {/* Goal List Section */}
      <section className="flex-grow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold tracking-wider text-zen-dark">目標清單</h3>
          <button
            onClick={() => setIsAddOpen(true)}
            className="text-xs text-gray-500 hover:text-zen-dark font-medium transition-colors flex items-center space-x-0.5"
          >
            <span>新增目標</span>
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {goals.length === 0 ? (
              <div className="bg-white/40 border border-dashed border-zen-circle rounded-2xl p-8 text-center">
                <p className="text-sm text-gray-400">目前沒有設定任何目標。踏出第一步吧！</p>
                <button
                  onClick={() => setIsAddOpen(true)}
                  className="mt-3 text-xs bg-zen-dark text-white py-1.5 px-3.5 rounded-full hover:bg-opacity-90 transition-all font-medium"
                >
                  新增年度目標 +
                </button>
              </div>
            ) : (
              goals.map(goal => {
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => {
                      setEditingGoal(goal);
                      setTempProgress(goal.progress);
                    }}
                    className="bg-white rounded-2xl p-4 border border-white hover:border-zen-circle shadow-[0_4px_12px_rgba(0,0,0,0.01)] flex items-center justify-between transition-all duration-300 cursor-pointer active:scale-98"
                  >
                    <div className="flex items-center space-x-3.5 flex-grow">
                      {/* Category Icon */}
                      <div className={`p-2.5 rounded-full ${getGoalBg(goal.category)} shrink-0`}>
                        {getIconComponent(goal.icon)}
                      </div>

                      {/* Detail Text */}
                      <div className="flex-grow">
                        <span className="text-sm font-semibold text-zen-dark block tracking-wide">
                          {goal.name}
                        </span>
                        <span className="text-[11px] text-gray-400 mt-0.5 block tracking-wide">
                          {goal.description}
                        </span>
                      </div>
                    </div>

                    {/* Completion Ring Percent indicator */}
                    <div className="flex items-center space-x-4 pl-3">
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="24"
                            cy="24"
                            r="19"
                            stroke="#EBE4D8"
                            strokeWidth="3.5"
                            fill="transparent"
                            className="opacity-70"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r="19"
                            stroke="#3D4436"
                            strokeWidth="3.5"
                            fill="transparent"
                            strokeDasharray={119.3}
                            strokeDashoffset={119.3 - (119.3 * goal.progress) / 100}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="absolute text-[10px] font-bold font-mono text-zen-dark">
                          {goal.progress}%
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Adjust Goal Progress Drawer */}
      <AnimatePresence>
        {editingGoal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingGoal(null)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-zen-beige border-t border-zen-circle rounded-t-3xl shadow-2xl p-8 z-50"
            >
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />

              <div className="text-center mb-6">
                <span className="text-xs text-gray-400 tracking-wider font-semibold block mb-1">編輯目標進度</span>
                <h3 className="text-lg font-bold text-zen-dark">{editingGoal.name}</h3>
                <p className="text-xs text-gray-500 font-light mt-1">{editingGoal.description}</p>
              </div>

              <div className="flex flex-col items-center space-y-6">
                <div className="text-4xl font-bold font-mono text-zen-dark">
                  {tempProgress}%
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={tempProgress}
                  onChange={(e) => setTempProgress(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-zen-dark focus:outline-none"
                />

                <div className="flex justify-between w-full text-[10px] text-gray-400 font-mono px-1">
                  <span>0% 起點</span>
                  <span>50% 半程</span>
                  <span>100% 達成</span>
                </div>

                <div className="flex space-x-3 w-full mt-4">
                  <button
                    onClick={() => deleteGoal(editingGoal.id)}
                    className="py-3 px-4 border border-red-200 text-red-500 rounded-xl hover:bg-red-50 transition-colors flex items-center justify-center"
                    title="刪除此目標"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setEditingGoal(null)}
                    className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-500 font-medium tracking-wide text-sm hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={saveGoalProgress}
                    className="flex-1 py-3 bg-zen-dark text-white rounded-xl font-medium tracking-wide text-sm hover:bg-opacity-90 transition-colors"
                  >
                    儲存變更
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Goal Sliding Overlay */}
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
                新增年度目標
              </h3>

              <form onSubmit={handleAddGoal} className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-1.5 block">目標名稱</label>
                  <input
                    type="text"
                    required
                    value={newGoalName}
                    onChange={(e) => setNewGoalName(e.target.value)}
                    placeholder="例如：建立健康作息、提高英文口說..."
                    className="w-full px-4 py-3 bg-white border-0 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-1.5 block">核心指標 / 說明</label>
                  <input
                    type="text"
                    value={newGoalDesc}
                    onChange={(e) => setNewGoalDesc(e.target.value)}
                    placeholder="例如：規律運動與均衡飲食..."
                    className="w-full px-4 py-3 bg-white border-0 focus:ring-2 focus:ring-zen-dark rounded-xl text-zen-dark text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-2 block">分類範疇</label>
                  <div className="grid grid-cols-4 gap-2">
                    {([
                      { key: 'growth', label: '成長' },
                      { key: 'mind', label: '身心' },
                      { key: 'finance', label: '財務' },
                      { key: 'relationships', label: '生活' },
                    ] as const satisfies ReadonlyArray<{ key: LifeCategory; label: string }>).map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setNewGoalCategory(cat.key)}
                        className={`py-2 px-1 rounded-xl text-xs border text-center font-medium transition-all ${
                          newGoalCategory === cat.key
                            ? 'bg-zen-dark border-zen-dark text-white'
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-500 font-medium tracking-wide mb-1.5 block">
                    初始完成進度 ({newGoalProgress}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={newGoalProgress}
                    onChange={(e) => setNewGoalProgress(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-zen-dark"
                  />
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
