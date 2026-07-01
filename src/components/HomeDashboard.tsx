import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, Heart, Users, Target, CircleDollarSign, Bookmark, RefreshCw, Plus, 
  Trash2, Check, BookOpen, Volume2, Feather, 
  Wind, Layers, Type as TypeIcon, Image as ImageIcon, 
  Share2, ChevronRight, X, 
  Music, ChevronLeft, Award, Sunset
} from 'lucide-react';
import { Task, LifeBalance, Quote } from '../types';
import { INITIAL_QUOTES } from '../data/quotes';
import type { AuthUser } from '../lib/authSession';
import { STORAGE_KEYS } from '../lib/storageKeys';
import { useUserLocalStorage } from '../hooks/useUserLocalStorage';
import MemberMenu from './MemberMenu';

interface HomeDashboardProps {
  user: AuthUser;
  onLogout: () => void;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  balance: LifeBalance;
  setBalance: Dispatch<SetStateAction<LifeBalance>>;
  quotes: Quote[];
  setQuotes: Dispatch<SetStateAction<Quote[]>>;
  onAddTaskClick: () => void;
  onExploreTrend: () => void;
}

export default function HomeDashboard({
  user,
  onLogout,
  tasks,
  setTasks,
  balance,
  setBalance,
  quotes,
  setQuotes,
  onAddTaskClick,
  onExploreTrend,
}: HomeDashboardProps) {
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [greeting, setGreeting] = useState('早安');
  const [selectedBalanceKey, setSelectedBalanceKey] = useState<keyof LifeBalance | null>(null);
  const [tempBalanceValue, setTempBalanceValue] = useState(5.0);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);

  const [homeMode, setHomeMode] = useUserLocalStorage<'checklist' | 'oracle'>(
    user.email,
    STORAGE_KEYS.HOME_MODE,
    'checklist',
    (raw) => {
      try {
        const parsed = JSON.parse(raw) as string;
        if (parsed === 'checklist' || parsed === 'oracle') return parsed;
      } catch {
        if (raw === 'checklist' || raw === 'oracle') return raw;
      }
      return null;
    }
  );

  // States for sub-apps & daily rune modal
  const [selectedQuickLink, setSelectedQuickLink] = useState<string | null>(null);
  const [showRuneDetails, setShowRuneDetails] = useState(false);

  // LOC1: 觀詩 Poetry
  const poems = [
    { text: "生如夏花之絢爛，死如秋葉之靜美。", author: "泰戈爾", background: "from-[#FDFBF7] to-[#EBE4D8]" },
    { text: "萬物皆有裂痕，那是光照進來的地方。", author: "李歐納·柯恩", background: "from-[#F5F2EB] to-[#DFD8C8]" },
    { text: "心如止水，何處落塵埃。放緩腳步，清澈自然在。", author: "禪意墨卷", background: "from-[#FCF9F2] to-[#E5DEC9]" },
    { text: "行到水窮處，坐看雲起時。偶然值林叟，談笑無還期。", author: "王維", background: "from-[#F9F6EE] to-[#E3DCC8]" },
  ];
  const [selectedPoemIndex, setSelectedPoemIndex] = useState(0);

  // LOC2: 遊戲 Oracle Cards
  const oracleCardsData = [
    { word: "靜", translation: "Stillness", definition: "內在平靜，在繁忙中抽離，如如不動。" },
    { word: "恆", translation: "Consistency", definition: "持之以恆，小步累積，終成浩瀚之江。" },
    { word: "通", translation: "Flow", definition: "順應局勢，保持彈性，圓融無礙。" },
    { word: "悟", translation: "Wisdom", definition: "靈光乍現，理解本質，內化為真實力量。" },
    { word: "容", translation: "Tolerance", definition: "包容萬物，接納當下，海納百川。" },
  ];
  const [drawnOracleCard, setDrawnOracleCard] = useState<typeof oracleCardsData[0] | null>(null);

  // LOC3: 音樂 Ambient sound simulator
  const [isPlayingRain, setIsPlayingRain] = useState(false);
  const [isPlayingWind, setIsPlayingWind] = useState(false);
  const [isPlayingWaves, setIsPlayingWaves] = useState(false);
  const [isPlayingForest, setIsPlayingForest] = useState(false);

  // LOC4: 寫作 Journal Scratchpad
  const [writerMood, setWriterMood] = useState('平靜');
  const [writerContent, setWriterContent] = useState('');
  const [journalLogs, setJournalLogs] = useUserLocalStorage<Array<{ id: string; date: string; mood: string; content: string }>>(
    user.email,
    STORAGE_KEYS.JOURNAL_LOGS,
    []
  );

  const saveJournalLog = () => {
    if (!writerContent.trim()) return;
    const newLog = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      mood: writerMood,
      content: writerContent
    };
    setJournalLogs((prev) => [newLog, ...prev]);
    setWriterContent('');
    triggerNotification('已成功發佈心情日誌！');
  };

  // LOC5: 共振 Breathing
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathingSeconds, setBreathingSeconds] = useState(4);
  const [breathingCount, setBreathingCount] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isBreathingActive) {
      interval = setInterval(() => {
        setBreathingSeconds(prev => {
          if (prev <= 1) {
            setBreathingPhase(current => {
              if (current === 'inhale') {
                return 'hold';
              } else if (current === 'hold') {
                return 'exhale';
              } else {
                setBreathingCount(c => c + 1);
                return 'inhale';
              }
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathingSeconds(4);
      setBreathingPhase('inhale');
    }
    return () => clearInterval(interval);
  }, [isBreathingActive]);

  // LOC6: 句型藍圖 Intent Blueprint
  const [blueprintWord1, setBlueprintWord1] = useState('平靜');
  const [blueprintWord2, setBlueprintWord2] = useState('生活與工作的挑戰');
  const [blueprintWord3, setBlueprintWord3] = useState('專注做好每一件小事');

  // LOC7: 文字鏈美學 Calligraphy Banner
  const [bannerText, setBannerText] = useState('簡化生活 專注當下 慢步前行');

  // LOC8: 生活圖籍 Wallpapers
  const [selectedThemeId, setSelectedThemeId] = useState(0);
  const wallpaperThemes = [
    { name: "靜謐極簡", bg: "bg-gradient-to-tr from-[#EBE4D8] via-[#F2EEE6] to-white", textColor: "text-[#3D4436]" },
    { name: "深邃星空", bg: "bg-gradient-to-tr from-[#1E2022] via-[#2B2D2F] to-[#3D4436]", textColor: "text-[#EBE4D8]" },
    { name: "和風暖木", bg: "bg-gradient-to-tr from-[#DFD3C3] via-[#F0E5D8] to-[#FCF8F2]", textColor: "text-[#6D5D50]" },
    { name: "翠竹流溪", bg: "bg-gradient-to-tr from-[#DDF2F3] via-[#E6F4F5] to-white", textColor: "text-[#4A6B6C]" }
  ];
  const [wallpaperIntention, setWallpaperIntention] = useState('保持內心的留白與專注');

  // Set greeting dynamically based on the current hour
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) {
      setGreeting('早安');
    } else if (hour >= 11 && hour < 14) {
      setGreeting('午安');
    } else if (hour >= 14 && hour < 18) {
      setGreeting('下午好');
    } else {
      setGreeting('晚安');
    }
  }, []);

  // Set initial quote if empty
  useEffect(() => {
    if (quotes.length === 0) {
      setQuotes(INITIAL_QUOTES);
    }
  }, [quotes, setQuotes]);

  const activeQuote = quotes[currentQuoteIndex] || { id: '0', text: '簡化生活的關鍵，在於知道什麼值得專注。', author: 'LOC', bookmarked: false };

  const toggleTask = (taskId: string) => {
    setTasks(prev =>
      prev.map(task => {
        if (task.id === taskId) {
          const newStatus = !task.completed;
          if (newStatus) {
            triggerNotification(`完成了工作：「${task.text}」！`);
          }
          return { ...task, completed: newStatus };
        }
        return task;
      })
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    triggerNotification('已刪除工作');
  };

  const toggleBookmark = (quoteId: string) => {
    setQuotes(prev =>
      prev.map(q => (q.id === quoteId ? { ...q, bookmarked: !q.bookmarked } : q))
    );
  };

  const triggerNotification = (message: string) => {
    setNotificationMessage(message);
    setTimeout(() => {
      setNotificationMessage(null);
    }, 3000);
  };

  const nextQuote = () => {
    if (quotes.length > 0) {
      setCurrentQuoteIndex((currentQuoteIndex + 1) % quotes.length);
    }
  };

  const handleBalanceCardClick = (key: keyof LifeBalance) => {
    setSelectedBalanceKey(key);
    setTempBalanceValue(balance[key]);
  };

  const saveBalanceValue = () => {
    if (selectedBalanceKey) {
      setBalance(prev => ({
        ...prev,
        [selectedBalanceKey]: parseFloat(tempBalanceValue.toFixed(1)),
      }));
      setSelectedBalanceKey(null);
      triggerNotification('生活平衡指數已更新');
    }
  };



  const balanceItems = [
    { key: 'mind' as const, label: '身心', icon: Heart, color: 'bg-red-50 text-red-500 border-red-100', barColor: 'bg-red-400' },
    { key: 'relationships' as const, label: '關係', icon: Users, color: 'bg-blue-50 text-blue-500 border-blue-100', barColor: 'bg-blue-400' },
    { key: 'growth' as const, label: '成長', icon: Target, color: 'bg-amber-50 text-amber-500 border-amber-100', barColor: 'bg-amber-400' },
    { key: 'finance' as const, label: '財務', icon: CircleDollarSign, color: 'bg-emerald-50 text-emerald-500 border-emerald-100', barColor: 'bg-emerald-400' },
  ];

  const getBalanceIcon = (category: string) => {
    switch (category) {
      case 'mind': return Heart;
      case 'relationships': return Users;
      case 'growth': return Target;
      case 'finance': return CircleDollarSign;
      default: return Heart;
    }
  };

  return (
    <div className="bg-zen-beige min-h-screen pb-24 px-5 pt-6 max-w-md mx-auto w-full flex flex-col font-sans relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {notificationMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 bg-zen-dark text-white px-5 py-3 rounded-full shadow-lg z-50 text-xs tracking-wider flex items-center space-x-2 font-medium"
          >
            <span>{notificationMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <header className="flex items-center justify-between mb-5">
        <h1 className="text-3xl font-light tracking-[0.2em] text-zen-dark">LOC</h1>
        <div className="flex items-center space-x-2">
          <button 
            type="button"
            onClick={() => triggerNotification('尚無新通知')}
            aria-label="通知"
            className="min-h-11 min-w-11 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform relative"
          >
            <Bell className="h-4.5 w-4.5" />
          </button>
          <MemberMenu user={user} onLogout={onLogout} />
        </div>
      </header>

      {/* Mode Selector Pill Switcher */}
      <div className="bg-[#E5DEC9]/50 p-1 rounded-full flex mb-6 border border-white/40">
        <button
          onClick={() => setHomeMode('checklist')}
          className={`flex-1 py-2 text-center text-xs font-semibold rounded-full transition-all tracking-wide ${
            homeMode === 'checklist'
              ? 'bg-zen-dark text-white shadow-sm'
              : 'text-gray-500 hover:text-zen-dark'
          }`}
        >
          專注清單
        </button>
        <button
          onClick={() => setHomeMode('oracle')}
          className={`flex-1 py-2 text-center text-xs font-semibold rounded-full transition-all tracking-wide ${
            homeMode === 'oracle'
              ? 'bg-zen-dark text-white shadow-sm'
              : 'text-gray-500 hover:text-zen-dark'
          }`}
        >
          自我探索
        </button>
      </div>

      <AnimatePresence mode="wait">
        {homeMode === 'checklist' ? (
          <motion.div
            key="checklist-mode"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="flex-grow flex flex-col"
          >
            {/* Greeting and Intro */}
            <section className="mb-6">
              <h2 className="text-xl font-light text-zen-dark leading-snug tracking-wide mb-1">
                {greeting}，讓我們專注於
              </h2>
              <h2 className="text-xl font-semibold text-zen-dark leading-snug tracking-wide">
                真正重要的事。
              </h2>
            </section>

            {/* Today's Focus Section */}
            <section className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold tracking-wider text-zen-dark">今日重點</h3>
                <button 
                  onClick={onAddTaskClick}
                  className="text-xs text-gray-500 hover:text-zen-dark font-medium transition-colors flex items-center space-x-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>新增焦點</span>
                </button>
              </div>

              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {tasks.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white/50 border border-dashed border-zen-circle rounded-2xl p-6 text-center"
                    >
                      <p className="text-xs text-gray-400">今天還沒有安排重點，給自己留點空白吧</p>
                      <button
                        onClick={onAddTaskClick}
                        className="mt-3 text-xs bg-zen-dark text-white py-1.5 px-3.5 rounded-full hover:bg-opacity-90 transition-all font-medium"
                      >
                        新增今日工作
                      </button>
                    </motion.div>
                  ) : (
                    tasks.map(task => {
                      const CategoryIcon = getBalanceIcon(task.category);
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className={`bg-white rounded-xl p-3.5 border shadow-[0_2px_8px_rgba(0,0,0,0.01)] flex items-center justify-between transition-all duration-300 ${
                            task.completed ? 'border-zen-circle bg-white/75 opacity-70' : 'border-white'
                          }`}
                        >
                          <div className="flex items-center space-x-3.5 flex-grow">
                            {/* Interactive Custom Checkbox */}
                            <button
                              onClick={() => toggleTask(task.id)}
                              className={`w-5.5 h-5.5 rounded-full border flex items-center justify-center transition-all ${
                                task.completed
                                  ? 'bg-zen-dark border-zen-dark text-white'
                                  : 'border-gray-300 hover:border-zen-dark bg-transparent'
                              }`}
                            >
                              {task.completed && <Check className="h-3 w-3 stroke-[3px]" />}
                            </button>

                            {/* Task Text & Time */}
                            <div className="flex-grow">
                              <span
                                className={`text-xs block transition-all tracking-wide ${
                                  task.completed ? 'line-through text-gray-400' : 'text-zen-dark font-medium'
                                }`}
                              >
                                {task.text}
                              </span>
                              <span className="text-[10px] text-gray-400 mt-0.5 block font-mono">
                                {task.time}
                              </span>
                            </div>
                          </div>

                          {/* Right side category icon or delete button */}
                          <div className="flex items-center space-x-2 pl-2">
                            <div className="p-1.5 rounded-full bg-zen-beige/60 text-zen-dark">
                              <CategoryIcon className="h-3.5 w-3.5" />
                            </div>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                              title="刪除"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* Life Balance Section */}
            <section className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold tracking-wider text-zen-dark">生活平衡</h3>
                <span className="text-xs text-gray-400 font-mono">
                  平均：{((balance.mind + balance.relationships + balance.growth + balance.finance) / 4).toFixed(1)} / 10
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {balanceItems.map(item => {
                  const IconComponent = item.icon;
                  const score = balance[item.key];
                  const percent = score * 10;

                  return (
                    <button
                      key={item.key}
                      onClick={() => handleBalanceCardClick(item.key)}
                      className="bg-white rounded-xl p-2.5 border border-white hover:border-zen-circle transition-all shadow-sm flex flex-col items-center text-center group active:scale-95 duration-200"
                    >
                      <div className={`p-1.5 rounded-full mb-1.5 border ${item.color} group-hover:scale-105 transition-transform`}>
                        <IconComponent className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-[10px] text-gray-400 mb-0.5">{item.label}</span>
                      <span className="text-xs font-semibold text-zen-dark font-mono mb-1.5">{score}</span>
                      
                      {/* Micro Progress Bar */}
                      <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                        <div
                          className={`${item.barColor} h-full rounded-full transition-all duration-500`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Inspiration Card */}
            <section className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold tracking-wider text-zen-dark">靈感卡片</h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={nextQuote}
                    className="text-xs text-gray-500 hover:text-zen-dark font-medium transition-colors flex items-center space-x-1"
                  >
                    <RefreshCw className="h-2.5 w-2.5" />
                    <span>換一張</span>
                  </button>
                </div>
              </div>

              <motion.div
                key={activeQuote.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-5 border border-white shadow-sm relative"
              >
                <div className="absolute top-0 left-8 w-8 h-1 bg-zen-dark rounded-b-full opacity-60" />
                
                <p className="text-xs text-zen-dark font-light leading-relaxed tracking-wide mb-4">
                  「{activeQuote.text}」
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 tracking-wider">
                    —— {activeQuote.author}
                  </span>
                  <button
                    onClick={() => toggleBookmark(activeQuote.id)}
                    className={`p-1.5 rounded-full transition-colors ${
                      activeQuote.bookmarked
                        ? 'bg-zen-beige text-zen-dark'
                        : 'text-gray-300 hover:text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${activeQuote.bookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </motion.div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="oracle-mode"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="flex-grow flex flex-col space-y-5"
          >
            {/* Greeting */}
            <section className="mb-1">
              <h2 className="text-xl font-light text-zen-dark leading-snug tracking-wide mb-1">
                {greeting}，{user.displayName}
              </h2>
              <p className="text-xs text-gray-500 tracking-wide font-light">
                今天想探索什麼方向的自己？
              </p>
            </section>

            {/* Daily Rune Card Widget */}
            <section className="bg-white rounded-2xl p-5 border border-white shadow-[0_4px_16px_rgba(0,0,0,0.015)] flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] text-gray-400 font-semibold tracking-widest">今日一符文</span>
                <span className="text-[9px] text-gray-400 font-mono">每日 08:00 更新</span>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                {/* Lavender Circle Rune Icon */}
                <div className="w-14 h-14 rounded-full bg-[#9C958E]/90 flex flex-col items-center justify-center text-white shadow-sm relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#9C958E] to-[#B0A8A0] opacity-40" />
                  <Sunset className="h-5 w-5 mb-0.5 relative z-10" />
                  <span className="text-[8px] font-mono tracking-tighter opacity-80 relative z-10">MIRROR</span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-zen-dark flex items-center space-x-1.5">
                    <span>鏡 · 正</span>
                    <span className="px-1.5 py-0.2 bg-gray-100 text-gray-500 text-[8px] rounded-full">映照</span>
                  </h4>
                  <p className="text-xs text-gray-500 font-light mt-1">
                    看見本質，理解當下的真實。
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowRuneDetails(true)}
                className="w-full bg-zen-beige/60 hover:bg-zen-beige border border-zen-circle text-[11px] font-semibold text-zen-dark py-2.5 rounded-xl transition-all flex items-center justify-center space-x-1 mt-1 active:scale-[0.98]"
              >
                <span>查看解析</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </section>

            {/* Weekly Trend Quick Indicator */}
            <section className="bg-white rounded-2xl p-5 border border-white shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] text-gray-400 font-semibold tracking-widest">本週趨勢</span>
              </div>

              {/* Mon-Sun Rune mini dots representing mockup */}
              <div className="grid grid-cols-7 gap-1.5 mb-4">
                {[
                  { name: '光', label: '二', bg: 'bg-[#535D7E]' },
                  { name: '讓', label: '三', bg: 'bg-[#C27D5F]' },
                  { name: '鏡', label: '四', bg: 'bg-[#9C958E]' },
                  { name: '封', label: '五', bg: 'bg-[#B0A798]' },
                  { name: '悟', label: '六', bg: 'bg-[#60808F]' },
                  { name: '', label: '日', bg: 'border border-gray-200' },
                  { name: '', label: '一', bg: 'border border-gray-200' }
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-[9px] text-gray-400 mb-1.5 font-mono">{item.label}</span>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm ${item.bg}`}>
                      {item.name}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onExploreTrend}
                className="w-full bg-zen-beige/60 hover:bg-zen-beige border border-zen-circle text-[11px] font-semibold text-zen-dark py-2.5 rounded-xl transition-all flex items-center justify-center space-x-1 active:scale-[0.98]"
              >
                <span>查看趨勢解析</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </section>

            {/* Quick Links 4x2 Grid (LOC1 - LOC8) */}
            <section className="space-y-3">
              <span className="text-[10px] text-gray-400 font-semibold tracking-widest block">快速連結</span>

              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { id: 'poetry', code: 'LOC1', name: '觀詩', desc: '幽靜禪意', icon: BookOpen, color: 'text-indigo-600 bg-indigo-50/70 border-indigo-100/50' },
                  { id: 'game', code: 'LOC2', name: '遊戲', desc: '符文占卡', icon: Target, color: 'text-rose-600 bg-rose-50/70 border-rose-100/50' },
                  { id: 'ambient', code: 'LOC3', name: '音樂', desc: '大自然聲', icon: Music, color: 'text-sky-600 bg-sky-50/70 border-sky-100/50' },
                  { id: 'write', code: 'LOC4', name: '寫作', desc: '隨筆日誌', icon: Feather, color: 'text-emerald-600 bg-emerald-50/70 border-emerald-100/50' },
                  { id: 'breath', code: 'LOC5', name: '共振', desc: '呼吸訓練', icon: Wind, color: 'text-purple-600 bg-purple-50/70 border-purple-100/50' },
                  { id: 'intent', code: 'LOC6', name: '句型藍圖', desc: '意念設計', icon: TypeIcon, color: 'text-amber-600 bg-amber-50/70 border-amber-100/50' },
                  { id: 'textchain', code: 'LOC7', name: '文字美學', desc: '視覺條幅', icon: Layers, color: 'text-teal-600 bg-teal-50/70 border-teal-100/50' },
                  { id: 'atlas', code: 'LOC8', name: '生活圖籍', desc: '極簡壁紙', icon: ImageIcon, color: 'text-bronze bg-amber-50/30 border-amber-200/30' }
                ].map(link => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.id}
                      onClick={() => setSelectedQuickLink(link.id)}
                      className="bg-white hover:bg-zen-circle/20 border border-white hover:border-zen-circle rounded-xl p-3 flex flex-col items-center justify-center text-center transition-all duration-300 shadow-sm active:scale-95 group"
                    >
                      <div className={`p-2 rounded-full mb-1.5 border ${link.color} group-hover:scale-105 transition-transform`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-[10px] font-bold text-zen-dark">{link.name}</span>
                      <span className="text-[8px] text-gray-400 mt-0.5 font-mono">{link.code}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adjust Life Balance Slider Drawer */}
      <AnimatePresence>
        {selectedBalanceKey && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBalanceKey(null)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-zen-beige border-t border-zen-circle rounded-t-3xl shadow-2xl p-8 z-50"
            >
              <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />
              
              <div className="flex items-center space-x-3 justify-center mb-6">
                <span className="text-xl font-light text-zen-dark">調整</span>
                <span className="text-xl font-semibold text-zen-dark">
                  {selectedBalanceKey === 'mind' ? '身心' : selectedBalanceKey === 'relationships' ? '關係' : selectedBalanceKey === 'growth' ? '成長' : '財務'}
                </span>
                <span className="text-xl font-light text-zen-dark">平衡度</span>
              </div>

              <div className="flex flex-col items-center space-y-6">
                <div className="text-4xl font-bold font-mono text-zen-dark">
                  {tempBalanceValue.toFixed(1)} <span className="text-sm font-normal text-gray-400">/ 10</span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.1"
                  value={tempBalanceValue}
                  onChange={(e) => setTempBalanceValue(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-zen-dark focus:outline-none"
                />

                <div className="flex justify-between w-full text-xs text-gray-400 px-1 font-mono">
                  <span>1.0 極需關注</span>
                  <span>5.0 平衡</span>
                  <span>10.0 極佳</span>
                </div>

                <div className="flex space-x-3 w-full mt-4">
                  <button
                    onClick={() => setSelectedBalanceKey(null)}
                    className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-500 font-medium tracking-wide text-sm hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={saveBalanceValue}
                    className="flex-1 py-3 bg-zen-dark text-white rounded-xl font-medium tracking-wide text-sm hover:bg-opacity-90 transition-colors"
                  >
                    儲存更新
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Daily Rune Detailed Parsing Modal (Screen 4 of Mockup 1) */}
      <AnimatePresence>
        {showRuneDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 overflow-y-auto"
          >
            <div className="min-h-screen bg-zen-beige py-6 px-6 max-w-md mx-auto w-full relative flex flex-col justify-between">
              {/* Header inside modal */}
              <div>
                <div className="flex items-center justify-between mb-8">
                  <button
                    type="button"
                    onClick={() => setShowRuneDetails(false)}
                    aria-label="關閉符文解析"
                    className="min-h-11 min-w-11 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <span className="text-sm font-semibold text-zen-dark tracking-wide">今日一符文</span>
                  <button
                    onClick={() => triggerNotification('已成功複製分享連結！')}
                    className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
                  >
                    <Share2 className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Big Lavender Circle Rune Icon */}
                <div className="flex flex-col items-center text-center mt-4 mb-6">
                  <div className="w-24 h-24 rounded-full bg-[#9C958E] flex flex-col items-center justify-center text-white shadow-md relative overflow-hidden mb-4">
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#9C958E] to-[#B0A8A0] opacity-30" />
                    <Sunset className="h-9 w-9 mb-1 text-white relative z-10" />
                    <span className="text-[10px] font-mono tracking-widest text-white/90 relative z-10">MIRROR</span>
                  </div>

                  <h3 className="text-xl font-bold text-zen-dark tracking-wide">鏡 · 正</h3>
                  <span className="text-xs text-gray-400 font-semibold tracking-widest mt-1">映照</span>
                  <p className="text-xs text-gray-500 font-light max-w-[280px] mt-2 leading-relaxed">
                    看見本質，理解當下的真實。
                  </p>
                </div>

                {/* Main analysis */}
                <div className="space-y-6">
                  <div>
                    <h5 className="text-xs text-gray-400 font-bold tracking-widest mb-2.5">符文解析</h5>
                    <div className="bg-white rounded-xl p-4.5 border border-white/60 shadow-sm">
                      <p className="text-xs text-zen-dark font-light leading-relaxed">
                        鏡象徵映照與真相。今天適合觀察人事物之本質，放下成見，誠實面對自己的感受與選擇。外在的局勢可能變幻，但你內心的明鏡將為你照出真實方向。
                      </p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs text-gray-400 font-bold tracking-widest mb-2.5">建議方向</h5>
                    <div className="bg-white rounded-xl p-4 border border-white/60 shadow-sm space-y-3">
                      {[
                        { label: '觀察', desc: '留意細節與內在感受' },
                        { label: '理解', desc: '嘗試理解背後的原因' },
                        { label: '行動', desc: '做出真實且一致的選擇' }
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center space-x-3 text-xs">
                          <span className="px-2 py-0.5 bg-zen-beige text-zen-dark font-bold rounded-md font-mono text-[10px]">
                            {item.label}
                          </span>
                          <span className="text-gray-600 font-light">{item.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs text-gray-400 font-bold tracking-widest mb-2.5">適合關注的面向</h5>
                    <div className="flex flex-wrap gap-2">
                      {['人際關係', '自我成長', '工作決策', '情緒調整'].map((tag, idx) => (
                        <span key={idx} className="px-3.5 py-1.5 bg-white text-gray-600 border border-white hover:border-zen-circle rounded-full text-[10px] font-semibold transition-colors shadow-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer action */}
              <div className="mt-8 space-y-3 pt-6 border-t border-zen-circle">
                <button
                  onClick={() => {
                    triggerNotification('已記錄今日對「鏡·正」符文的感受。');
                    setShowRuneDetails(false);
                  }}
                  className="w-full bg-zen-dark hover:bg-opacity-90 text-white text-xs py-3.5 rounded-xl font-semibold tracking-wider transition-all flex items-center justify-center space-x-1.5 shadow-md active:scale-[0.98]"
                >
                  <Check className="h-4 w-4" />
                  <span>記錄今日感受</span>
                </button>
                <button
                  onClick={() => {
                    setShowRuneDetails(false);
                    triggerNotification('已跳轉至相關日誌！');
                  }}
                  className="w-full text-center text-xs text-gray-400 hover:text-zen-dark transition-colors font-medium underline underline-offset-4"
                >
                  查看相關日誌 →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Bento QuickLink Sub-app Modals (LOC1 to LOC8) */}
      <AnimatePresence>
        {selectedQuickLink && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 overflow-y-auto"
          >
            <div className="min-h-screen bg-zen-beige py-6 px-5 max-w-md mx-auto w-full relative flex flex-col justify-between">
              <div>
                {/* Header inside bento modal */}
                <div className="flex items-center justify-between mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedQuickLink(null);
                      setIsBreathingActive(false);
                    }}
                    aria-label="返回"
                    className="min-h-11 min-w-11 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="text-center">
                    <span className="text-[10px] text-gray-400 font-mono block">
                      {selectedQuickLink === 'poetry' ? 'LOC1' :
                       selectedQuickLink === 'game' ? 'LOC2' :
                       selectedQuickLink === 'ambient' ? 'LOC3' :
                       selectedQuickLink === 'write' ? 'LOC4' :
                       selectedQuickLink === 'breath' ? 'LOC5' :
                       selectedQuickLink === 'intent' ? 'LOC6' :
                       selectedQuickLink === 'textchain' ? 'LOC7' : 'LOC8'}
                    </span>
                    <span className="text-sm font-bold text-zen-dark">
                      {selectedQuickLink === 'poetry' ? '觀詩' :
                       selectedQuickLink === 'game' ? '遊戲占卜' :
                       selectedQuickLink === 'ambient' ? '大自然聲景' :
                       selectedQuickLink === 'write' ? '心情隨筆' :
                       selectedQuickLink === 'breath' ? '身心共振呼吸' :
                       selectedQuickLink === 'intent' ? '意念句型藍圖' :
                       selectedQuickLink === 'textchain' ? '文字美學鏈' : '生活極簡圖籍'}
                    </span>
                  </div>
                  <button
                    onClick={() => triggerNotification('本篇已儲存至您本地的 LOC 書籤。')}
                    className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
                  >
                    <Bookmark className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Sub-app Specific Layout Renderer */}
                <div className="mt-4">
                  {/* LOC1: 觀詩 */}
                  {selectedQuickLink === 'poetry' && (
                    <div className="space-y-6">
                      <div className="text-center text-xs text-gray-500 font-light tracking-widest leading-relaxed mb-4">
                        輕觸下方刷新按鈕，為自己抽取今日的禪意詩歌。
                      </div>

                      <motion.div
                        key={selectedPoemIndex}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`bg-gradient-to-b ${poems[selectedPoemIndex].background} border border-zen-circle rounded-2xl p-8 text-center shadow-inner relative overflow-hidden`}
                      >
                        <div className="absolute top-4 left-4 text-xs font-mono text-gray-400/60 font-semibold select-none">ZEN POEM</div>
                        <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/20 rounded-full blur-lg" />
                        
                        <p className="text-lg font-light text-zen-dark leading-loose tracking-widest my-8 px-2 select-text">
                          {poems[selectedPoemIndex].text}
                        </p>
                        <div className="text-xs text-gray-500 font-medium tracking-wider mt-6">
                          —— {poems[selectedPoemIndex].author}
                        </div>
                      </motion.div>

                      <div className="flex space-x-3 justify-center">
                        <button
                          onClick={() => {
                            setSelectedPoemIndex((selectedPoemIndex + 1) % poems.length);
                            triggerNotification('已刷新禪詩。');
                          }}
                          className="flex items-center space-x-1.5 px-5 py-3 bg-white hover:bg-gray-50 border border-zen-circle text-xs font-semibold text-zen-dark rounded-xl transition-all shadow-sm active:scale-95"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>換一首</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* LOC2: 遊戲 Oracle Cards */}
                  {selectedQuickLink === 'game' && (
                    <div className="space-y-6">
                      <div className="text-center text-xs text-gray-500 font-light leading-relaxed max-w-[280px] mx-auto mb-6">
                        心中想著一件事或當前的心情，然後點擊抽取最能引導你的能量字卡。
                      </div>

                      {/* Drawn Reveal card if chosen */}
                      <AnimatePresence mode="wait">
                        {drawnOracleCard ? (
                          <motion.div
                            key="reveal"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl p-6.5 border border-zen-circle shadow-md text-center max-w-[280px] mx-auto relative overflow-hidden"
                          >
                            <div className="absolute inset-x-0 top-0 h-1 bg-zen-dark" />
                            <span className="text-[10px] font-mono tracking-widest text-gray-400 block mb-2">ENERGY SYMBOL</span>

                            {/* Big word */}
                            <div className="w-18 h-18 bg-zen-dark text-white rounded-full mx-auto flex items-center justify-center text-3xl font-bold font-serif mb-3 shadow-md">
                              {drawnOracleCard.word}
                            </div>

                            <h4 className="text-sm font-bold text-zen-dark">{drawnOracleCard.word} · {drawnOracleCard.translation}</h4>
                            <p className="text-xs text-gray-600 mt-4 leading-relaxed font-light bg-zen-beige/35 p-3 rounded-xl border border-zen-circle/30 select-text">
                              {drawnOracleCard.definition}
                            </p>

                            <button
                              onClick={() => {
                                setDrawnOracleCard(null);
                                triggerNotification('能量占卜已重置。');
                              }}
                              className="mt-6 text-xs text-gray-400 hover:text-zen-dark font-medium underline underline-offset-4"
                            >
                              重新抽取
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="cards-grid"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-3 gap-3.5 justify-center max-w-[320px] mx-auto"
                          >
                            {oracleCardsData.map((card, idx) => (
                              <motion.button
                                key={idx}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  setDrawnOracleCard(card);
                                  triggerNotification(`抽中了「${card.word}」字卡！`);
                                }}
                                className="h-32 bg-zen-dark hover:bg-opacity-95 text-white rounded-xl flex flex-col items-center justify-between p-4.5 shadow-md relative overflow-hidden border border-white/10"
                              >
                                <div className="w-full flex justify-between text-[8px] font-mono text-white/40">
                                  <span>LOC2</span>
                                  <span>☯</span>
                                </div>
                                <div className="text-lg text-white/80 font-serif">ᛘ</div>
                                <div className="text-[9px] font-mono tracking-widest text-white/50">ORACLE</div>
                              </motion.button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* LOC3: 音樂 Ambient sound */}
                  {selectedQuickLink === 'ambient' && (
                    <div className="space-y-6">
                      <div className="text-center text-xs text-gray-500 font-light leading-relaxed max-w-[300px] mx-auto mb-4">
                        點擊播放自然之音，在大自然和諧聲景中，平息周遭的喧囂。
                      </div>

                      <div className="space-y-3 max-w-[320px] mx-auto">
                        {[
                          { id: 'rain', name: '林中細雨 Rain', active: isPlayingRain, toggle: () => setIsPlayingRain(!isPlayingRain), color: 'from-[#D2E0FB] to-[#8EACCD]' },
                          { id: 'wind', name: '深山夜風 Wind', active: isPlayingWind, toggle: () => setIsPlayingWind(!isPlayingWind), color: 'from-[#F9F3CC] to-[#D2E0FB]' },
                          { id: 'waves', name: '潮汐海浪 Ocean', active: isPlayingWaves, toggle: () => setIsPlayingWaves(!isPlayingWaves), color: 'from-[#D2E0FB] to-[#FDF4F5]' },
                          { id: 'forest', name: '清晨鳥鳴 Forest', active: isPlayingForest, toggle: () => setIsPlayingForest(!isPlayingForest), color: 'from-[#E2F6CA] to-[#C3E2C2]' }
                        ].map((sound, idx) => (
                          <div
                            key={idx}
                            className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                              sound.active
                                ? 'bg-white border-zen-dark shadow-sm'
                                : 'bg-white/40 border-white'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${sound.color} flex items-center justify-center text-zen-dark`}>
                                <Volume2 className="h-4.5 w-4.5" />
                              </div>
                              <span className="text-xs font-bold text-zen-dark tracking-wide">{sound.name}</span>
                            </div>

                            <button
                              onClick={sound.toggle}
                              className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider transition-all ${
                                sound.active
                                  ? 'bg-zen-dark text-white'
                                  : 'bg-white border border-zen-circle text-gray-500'
                              }`}
                            >
                              {sound.active ? '播放中' : '靜音'}
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Mock Visual Equalizer dancing bars */}
                      <div className="flex justify-center items-end h-8 space-x-1 pt-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(bar => {
                          const isAnyActive = isPlayingRain || isPlayingWind || isPlayingWaves || isPlayingForest;
                          return (
                            <motion.div
                              key={bar}
                              animate={isAnyActive ? { height: [8, 32, 12, 28, 8] } : { height: 8 }}
                              transition={{
                                duration: 1.2,
                                repeat: Infinity,
                                repeatType: "reverse",
                                delay: bar * 0.1
                              }}
                              className="w-1 bg-zen-dark/80 rounded-full"
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* LOC4: 寫作 Journal Scratchpad */}
                  {selectedQuickLink === 'write' && (
                    <div className="space-y-5">
                      <div className="text-center text-xs text-gray-500 font-light tracking-wide block mb-3">
                        隨心寫下當下的一念或反思。
                      </div>

                      <div className="bg-white rounded-2xl p-5 border border-white shadow-sm space-y-4 max-w-[340px] mx-auto">
                        {/* Mood selector */}
                        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                          <span className="text-xs text-gray-400 font-bold">當下心情</span>
                          <div className="flex space-x-1">
                            {['平靜', '喜悅', '沉思', '疲憊'].map(mood => (
                              <button
                                key={mood}
                                type="button"
                                onClick={() => setWriterMood(mood)}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
                                  writerMood === mood
                                    ? 'bg-zen-dark text-white'
                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                }`}
                              >
                                {mood}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Text area */}
                        <div>
                          <textarea
                            value={writerContent}
                            onChange={(e) => setWriterContent(e.target.value)}
                            placeholder="在這裡，讓思緒如水流淌..."
                            rows={4}
                            className="w-full border-0 focus:ring-0 p-1 text-xs text-zen-dark bg-transparent leading-relaxed placeholder-gray-300 resize-none"
                          />
                        </div>

                        <button
                          onClick={saveJournalLog}
                          disabled={!writerContent.trim()}
                          className="w-full bg-zen-dark text-white py-3 rounded-xl font-semibold tracking-wider text-xs hover:bg-opacity-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          發佈日誌隨筆
                        </button>
                      </div>

                      {/* Display recent logs */}
                      {journalLogs.length > 0 && (
                        <div className="space-y-2.5 max-w-[340px] mx-auto mt-4">
                          <span className="text-[10px] text-gray-400 font-bold tracking-widest block">最近日誌隨筆</span>
                          <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                            {journalLogs.map(log => (
                              <div key={log.id} className="bg-white/55 p-3 rounded-xl border border-white text-xs space-y-1">
                                <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                                  <span>{log.date}</span>
                                  <span className="bg-zen-beige px-1.5 rounded-full font-bold text-zen-dark">{log.mood}</span>
                                </div>
                                <p className="text-gray-600 font-light leading-relaxed select-text">{log.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* LOC5: 共振 Breathing */}
                  {selectedQuickLink === 'breath' && (
                    <div className="space-y-6">
                      <div className="text-center text-xs text-gray-500 font-light leading-relaxed max-w-[280px] mx-auto mb-4">
                        順應氣泡的收縮，調節吸氣與呼氣。放空大腦，深呼吸。
                      </div>

                      <div className="bg-white rounded-2xl p-8 border border-white shadow-sm text-center flex flex-col items-center max-w-[300px] mx-auto">
                        
                        {/* Giant pulsating bubble */}
                        <div className="w-48 h-48 flex items-center justify-center relative mb-6">
                          <AnimatePresence>
                            {isBreathingActive && (
                              <motion.div
                                animate={breathingPhase === 'inhale' ? { scale: [1, 1.8] } : breathingPhase === 'hold' ? { scale: 1.8 } : { scale: [1.8, 1] }}
                                transition={{ duration: 4, ease: "easeInOut" }}
                                className="absolute inset-0 bg-emerald-100/40 rounded-full border-2 border-emerald-300"
                              />
                            )}
                          </AnimatePresence>

                          <div className="w-28 h-28 bg-emerald-500 text-white rounded-full flex flex-col items-center justify-center shadow-lg relative z-10 border-4 border-white">
                            <Wind className="h-6 w-6 mb-1 text-white animate-pulse" />
                            <span className="text-xs font-bold font-mono text-white">
                              {isBreathingActive ? `${breathingSeconds}s` : 'READY'}
                            </span>
                          </div>
                        </div>

                        {/* State & progress indicators */}
                        <div className="space-y-2 mb-6">
                          <h4 className="text-sm font-bold text-zen-dark tracking-wider">
                            {!isBreathingActive ? '準備開始' :
                             breathingPhase === 'inhale' ? '吸氣 (Inhale)...' :
                             breathingPhase === 'hold' ? '屏息 (Hold)...' : '呼氣 (Exhale)...'}
                          </h4>
                          <p className="text-[11px] text-gray-400 font-mono">
                            已完成循環數：{breathingCount} 次
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setIsBreathingActive(!isBreathingActive);
                            if (!isBreathingActive) {
                              setBreathingCount(0);
                            }
                          }}
                          className={`w-full py-3.5 rounded-xl text-xs font-semibold tracking-wider transition-all shadow-sm ${
                            isBreathingActive
                              ? 'bg-red-500 text-white hover:bg-red-600'
                              : 'bg-zen-dark text-white hover:bg-opacity-95'
                          }`}
                        >
                          {isBreathingActive ? '暫停呼吸訓練' : '開始呼吸共振'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* LOC6: 句型藍圖 Intent Blueprint */}
                  {selectedQuickLink === 'intent' && (
                    <div className="space-y-5">
                      <div className="text-center text-xs text-gray-500 font-light tracking-wide block mb-3">
                        為你的意念建立結構化藍圖，在空白處填入意向。
                      </div>

                      <div className="bg-white rounded-2xl p-5 border border-white shadow-sm space-y-4 max-w-[340px] mx-auto">
                        <div className="space-y-3 font-serif text-sm text-zen-dark leading-loose text-left p-1">
                          <span className="block text-gray-400 font-sans text-[10px] font-bold tracking-widest uppercase mb-1">INTENTION BLUEPRINT</span>
                          <div>
                            今天，我選擇以 
                            <input
                              type="text"
                              value={blueprintWord1}
                              onChange={(e) => setBlueprintWord1(e.target.value)}
                              className="mx-1.5 px-2 py-0.5 border-b border-zen-dark text-xs focus:ring-0 text-center font-bold font-sans w-20 bg-transparent"
                            /> 
                            面對
                          </div>
                          <div>
                            <input
                              type="text"
                              value={blueprintWord2}
                              onChange={(e) => setBlueprintWord2(e.target.value)}
                              className="mx-1.5 px-2 py-0.5 border-b border-zen-dark text-xs focus:ring-0 text-center font-bold font-sans w-64 bg-transparent block my-1"
                            />
                            ，因為我相信
                          </div>
                          <div>
                            <input
                              type="text"
                              value={blueprintWord3}
                              onChange={(e) => setBlueprintWord3(e.target.value)}
                              className="mx-1.5 px-2 py-0.5 border-b border-zen-dark text-xs focus:ring-0 text-center font-bold font-sans w-64 bg-transparent block my-1"
                            />
                            。
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            triggerNotification('意念藍圖已保存至您今日的心靈意象！');
                            setSelectedQuickLink(null);
                          }}
                          className="w-full bg-zen-dark text-white py-3.5 rounded-xl font-semibold tracking-wider text-xs hover:bg-opacity-95 transition-all mt-3 shadow-md"
                        >
                          保存我的藍圖
                        </button>
                      </div>
                    </div>
                  )}

                  {/* LOC7: 文字鏈美學 Text Banner */}
                  {selectedQuickLink === 'textchain' && (
                    <div className="space-y-5">
                      <div className="text-center text-xs text-gray-500 font-light block mb-3">
                        將你的焦點詞彙轉換成精美的古典直立美學條幅。
                      </div>

                      <div className="bg-white rounded-2xl p-5 border border-white shadow-sm space-y-4 max-w-[340px] mx-auto text-center">
                        <input
                          type="text"
                          value={bannerText}
                          onChange={(e) => setBannerText(e.target.value)}
                          placeholder="輸入想視覺化的字句..."
                          maxLength={30}
                          className="w-full px-4 py-2.5 bg-zen-beige/35 border-0 focus:ring-1 focus:ring-zen-dark rounded-xl text-zen-dark text-xs shadow-inner"
                        />

                        {/* Elegant vertically stacked calligraphic strip */}
                        <div className="py-6 flex justify-center bg-[#FCF8F2] rounded-xl border border-dashed border-zen-circle">
                          <div className="bg-white py-8 px-6 border-2 border-zen-dark/45 shadow-lg flex flex-col items-center space-y-4 relative w-16">
                            <div className="absolute top-2 text-[6px] font-mono text-zen-dark/30">LOC7</div>
                            
                            {/* Vertical words */}
                            <div className="writing-mode-vertical text-xl font-semibold font-serif tracking-[0.25em] text-zen-dark flex flex-col space-y-1 py-1">
                              {bannerText.split(' ').map((phrase, pi) => (
                                <div key={pi} className="flex flex-col items-center">
                                  {phrase.split('').map((char, ci) => (
                                    <span key={ci} className="my-0.5">{char}</span>
                                  ))}
                                  {pi < bannerText.split(' ').length - 1 && <span className="h-4 w-1 border-t border-zen-circle my-1" />}
                                </div>
                              ))}
                            </div>

                            <div className="absolute bottom-2 text-[6px] font-mono text-zen-dark/30">印</div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            triggerNotification('已保存文字美學海報至本地！');
                            setSelectedQuickLink(null);
                          }}
                          className="w-full bg-zen-dark text-white py-3.5 rounded-xl font-semibold tracking-wider text-xs hover:bg-opacity-95 transition-all shadow-md"
                        >
                          匯出條幅
                        </button>
                      </div>
                    </div>
                  )}

                  {/* LOC8: 生活圖籍 Wallpapers */}
                  {selectedQuickLink === 'atlas' && (
                    <div className="space-y-5">
                      <div className="text-center text-xs text-gray-500 font-light block mb-3">
                        自製並保存極簡主義的治癒壁紙或鎖屏卡片。
                      </div>

                      <div className="bg-white rounded-2xl p-5 border border-white shadow-sm space-y-4 max-w-[340px] mx-auto">
                        
                        {/* Wallpaper Canvas Preview */}
                        <div className={`h-48 rounded-xl ${wallpaperThemes[selectedThemeId].bg} ${wallpaperThemes[selectedThemeId].textColor} flex flex-col items-center justify-between p-6 shadow-inner border border-zen-circle relative overflow-hidden transition-all duration-300`}>
                          <div className="text-[8px] font-mono tracking-widest uppercase opacity-40">LOC LIGHT ATLAS</div>
                          
                          {/* Inner typography */}
                          <div className="text-center space-y-2 relative z-10 px-2 select-text">
                            <p className="text-xs font-semibold font-serif tracking-widest">
                              {wallpaperIntention || '保持內心的留白與專注'}
                            </p>
                            <div className="w-6 h-[1px] bg-current mx-auto opacity-40" />
                            <p className="text-[9px] opacity-65 font-light tracking-wide">
                              {new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                          </div>

                          <div className="text-[7px] font-mono tracking-wider opacity-45">LIFE. ORGANIZED. CLOSER.</div>
                        </div>

                        {/* Theme picker */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-bold block">選擇背景主題</label>
                          <div className="grid grid-cols-4 gap-2">
                            {wallpaperThemes.map((theme, i) => (
                              <button
                                key={i}
                                onClick={() => setSelectedThemeId(i)}
                                className={`py-2 text-[10px] font-semibold border rounded-lg transition-all ${
                                  selectedThemeId === i
                                    ? 'bg-zen-dark text-white border-zen-dark'
                                    : 'bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100'
                                }`}
                              >
                                {theme.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Input custom intent */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] text-gray-400 font-bold block">自訂心靈格言</label>
                          <input
                            type="text"
                            value={wallpaperIntention}
                            onChange={(e) => setWallpaperIntention(e.target.value)}
                            placeholder="輸入你的自訂專注話語..."
                            className="w-full px-3.5 py-2.5 bg-zen-beige/35 border-0 focus:ring-1 focus:ring-zen-dark rounded-xl text-zen-dark text-xs shadow-inner"
                          />
                        </div>

                        <button
                          onClick={() => {
                            triggerNotification('已將極簡鎖屏圖片儲存至系統！');
                            setSelectedQuickLink(null);
                          }}
                          className="w-full bg-zen-dark text-white py-3 rounded-xl font-semibold text-xs tracking-wider hover:bg-opacity-95 transition-all shadow-md"
                        >
                          下載此壁紙
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Close Button inside bento modal */}
              <div className="mt-8 pt-6 border-t border-zen-circle">
                <button
                  onClick={() => {
                    setSelectedQuickLink(null);
                    setIsBreathingActive(false);
                  }}
                  className="w-full bg-zen-dark hover:bg-opacity-90 text-white text-xs py-3.5 rounded-xl font-semibold tracking-wider transition-all flex items-center justify-center space-x-1.5 active:scale-[0.98] shadow-md"
                >
                  <Check className="h-4 w-4" />
                  <span>結束當前探索</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
