import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, MoreHorizontal, Eye, MessageSquare, Inbox, Search, RefreshCw, MessageCircle, Sparkles, HelpCircle } from 'lucide-react';
import { Rune } from '../types';

interface RuneTrendProps {
  onBack: () => void;
}

export default function RuneTrend({ onBack }: RuneTrendProps) {
  const [activeTab, setActiveTab] = useState<'analysis' | 'curve'>('analysis');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnRune, setDrawnRune] = useState<Rune | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Preset Runes for the week timeline
  const weeklyRunes = [
    { name: '光', direction: '正', color: 'bg-[#535D7E]', textColor: 'text-[#535D7E]', offset: '10%' },
    { name: '讓', direction: '半逆', color: 'bg-[#C27D5F]', textColor: 'text-[#C27D5F]', offset: '25%' },
    { name: '鏡', direction: '正', color: 'bg-[#9C958E]', textColor: 'text-[#9C958E]', offset: '40%' },
    { name: '封', direction: '半逆', color: 'bg-[#DBD3C5]', textColor: 'text-[#B0A798]', offset: '55%' },
    { name: '悟', direction: '正', color: 'bg-[#60808F]', textColor: 'text-[#60808F]', offset: '70%' },
    { name: '空', direction: '空', color: 'bg-transparent border border-gray-300', textColor: 'text-gray-400', offset: '85%' },
    { name: '空', direction: '空', color: 'bg-transparent border border-gray-300', textColor: 'text-gray-400', offset: '95%' },
  ];

  // Rune drawing pool
  const runeOraclePool: Rune[] = [
    { id: 'r1', name: '光', symbol: 'ᛒ', direction: '正', color: 'bg-[#535D7E]', description: '光芒與洞察力', meaning: '代表看清事情的真相。適合進行深度的分析與自我反思，那些原本隱晦、看不清的線索今日將豁然開朗。' },
    { id: 'r2', name: '讓', symbol: 'ᚠ', direction: '半逆', color: 'bg-[#C27D5F]', description: '謙遜與蓄能', meaning: '代表放慢腳步，不強求主導權。今日適合多聽少說，給予他人展現的空間，也默默為自己的下一個階段積蓄能量。' },
    { id: 'r3', name: '鏡', symbol: 'ᛁ', direction: '正', color: 'bg-[#9C958E]', description: '映照與如實', meaning: '代表客觀與平靜。今日外界的反應是你內心狀態的鏡子。保持中立，不急著貼標籤，如實觀察一切。' },
    { id: 'r4', name: '封', symbol: 'ᚦ', direction: '半逆', color: 'bg-[#DBD3C5]', description: '邊界與沉澱', meaning: '代表設立健康的個人邊界。適合將注意力收回，好好整理個人空間或工作，不受外界繁雜訊息的打擾。' },
    { id: 'r5', name: '悟', symbol: 'ᚨ', direction: '正', color: 'bg-[#60808F]', description: '洞見與整合', meaning: '代表靈光一現與內化。心中的想法開始凝聚為智慧，是適合做決策、規劃未來以及展開學習的一天。' },
    { id: 'r6', name: '流', symbol: 'ᛚ', direction: '正', color: 'bg-[#7D9F80]', description: '順應與流動', meaning: '如同流水般順應局勢。不必過度抵抗周圍的變化，保持彈性，你會被帶領到最合適的安全港灣。' },
    { id: 'r7', name: '生', symbol: 'ᛃ', direction: '正', color: 'bg-[#CFA15A]', description: '豐盛與新生', meaning: '代表耕耘後的豐收，或一個全新的、充滿希望的計畫。對周遭的人事物表達感謝，會招來更多好運。' },
  ];

  const handleDrawRune = () => {
    setIsDrawing(true);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * runeOraclePool.length);
      const isReversed = Math.random() > 0.7;
      const drawn = { ...runeOraclePool[randomIndex] };
      if (isReversed && drawn.direction !== '空') {
        drawn.direction = '逆';
        drawn.meaning = `（逆位）${drawn.meaning} 提示注意不可過度偏執，多留心溝通。`;
      }
      setDrawnRune(drawn);
      setIsDrawing(false);
      showToast('符文占卜已完成');
    }, 1200);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="bg-zen-beige min-h-screen pb-24 px-6 pt-8 max-w-md mx-auto w-full flex flex-col font-sans select-none relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 bg-zen-dark text-white px-5 py-3 rounded-full shadow-lg z-50 text-xs tracking-wider font-medium"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <h2 className="text-lg font-bold tracking-wide text-zen-dark">本週符文趨勢</h2>
          <span className="text-xs text-gray-400 font-mono">6/17 - 6/23</span>
        </div>
        <button
          onClick={() => showToast('已成功同步星曆。')}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-600 hover:text-zen-dark border border-zen-circle shadow-sm active:scale-95 transition-transform"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </header>

      {/* Runes Weekly Indicator Grid/Timeline */}
      <section className="mb-8 bg-white/45 p-5.5 rounded-3xl border border-white/60 relative">
        <div className="flex justify-between items-center mb-6 relative">
          {weeklyRunes.map((rune, idx) => (
            <div key={idx} className="flex flex-col items-center flex-1 relative z-10">
              {/* Rune Colored Icon */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-white text-xs mb-1.5 shadow-[0_2px_6px_rgba(0,0,0,0.03)] ${rune.color}`}
              >
                {rune.name === '空' ? '' : rune.name}
              </div>
              {/* Direction text */}
              <span className="text-[9px] text-gray-400 tracking-wider">
                {rune.name === '空' ? '空' : `${rune.name}·${rune.direction}`}
              </span>
            </div>
          ))}

          {/* Connected timeline connector line (pathway) */}
          <div className="absolute left-[7%] right-[7%] top-[18px] h-[2px] bg-gray-200 z-0">
            {/* Dynamic line pathway matching the dots */}
            <div className="absolute left-0 w-[70%] h-full bg-zen-dark/60 rounded-full" />
          </div>
        </div>

        {/* Small slider node path indicator */}
        <div className="flex justify-between px-2 text-[10px] text-gray-400 font-mono mt-2">
          <span>一</span>
          <span>二</span>
          <span>三</span>
          <span>四</span>
          <span>五</span>
          <span>六</span>
          <span>日</span>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex border-b border-zen-circle mb-6">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`flex-1 text-center py-3 text-sm font-medium tracking-wide border-b-2 transition-all ${
            activeTab === 'analysis'
              ? 'border-zen-dark text-zen-dark font-semibold'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          趨勢解析
        </button>
        <button
          onClick={() => setActiveTab('curve')}
          className={`flex-1 text-center py-3 text-sm font-medium tracking-wide border-b-2 transition-all ${
            activeTab === 'curve'
              ? 'border-zen-dark text-zen-dark font-semibold'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          能量曲線
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-grow">
        <AnimatePresence mode="wait">
          {activeTab === 'analysis' ? (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Overall Energy Card */}
              <div className="space-y-2">
                <span className="text-xs text-gray-400 tracking-widest font-semibold block">整體能量</span>
                <h3 className="text-xl font-semibold text-zen-dark">
                  由明轉悟，逐步內化的一週。
                </h3>
                <p className="text-sm text-gray-500 font-light leading-relaxed">
                  本週從「看見」開始，經歷修正與映照，逐步收束，最後在理解中內化，能量走向穩定上升。
                </p>
              </div>

              {/* Weekly Takeaways */}
              <div className="space-y-3">
                <span className="text-xs text-gray-400 tracking-widest font-semibold block">本週重點</span>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-3 bg-white p-4.5 rounded-2xl border border-white shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-full">
                      <Eye className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-xs text-zen-dark font-medium tracking-wide">
                      容易看清真相，但也可能過度反思
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 bg-white p-4.5 rounded-2xl border border-white shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
                    <div className="p-2 bg-orange-50 text-orange-600 rounded-full">
                      <MessageSquare className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-xs text-zen-dark font-medium tracking-wide">
                      中段留意誤會與溝通落差
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 bg-white p-4.5 rounded-2xl border border-white shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
                    <div className="p-2 bg-beige text-amber-700 bg-amber-50 rounded-full">
                      <Inbox className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-xs text-zen-dark font-medium tracking-wide">
                      週末適合沉澱、整理與整合
                    </span>
                  </div>
                </div>
              </div>

              {/* Suggested Actions */}
              <div className="space-y-3">
                <span className="text-xs text-gray-400 tracking-widest font-semibold block">建議行動</span>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#EBE4D8]/55 rounded-2xl p-4.5 border border-white/40">
                    <Search className="h-5 w-5 text-zen-dark mb-2" />
                    <h4 className="text-xs font-semibold text-zen-dark mb-1">保持觀察</h4>
                    <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                      多聽少說，避免急著下結論
                    </p>
                  </div>

                  <div className="bg-[#EBE4D8]/55 rounded-2xl p-4.5 border border-white/40">
                    <RefreshCw className="h-5 w-5 text-zen-dark mb-2" />
                    <h4 className="text-xs font-semibold text-zen-dark mb-1">適時修正</h4>
                    <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                      調整步伐，讓方向更清晰
                    </p>
                  </div>

                  <div className="bg-[#EBE4D8]/55 rounded-2xl p-4.5 border border-white/40">
                    <MessageCircle className="h-5 w-5 text-zen-dark mb-2" />
                    <h4 className="text-xs font-semibold text-zen-dark mb-1">內在對話</h4>
                    <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                      每天留 10 分鐘與自己對話
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="curve"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Beautiful interactive SVG energy curve */}
              <div className="bg-white rounded-3xl p-6 border border-white shadow-[0_4px_15px_rgba(0,0,0,0.01)]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold text-zen-dark tracking-wide">能量走勢分析</span>
                  <span className="text-[10px] text-gray-400 font-mono">最高：85% / 最低：30%</span>
                </div>

                <div className="w-full h-44 relative">
                  {/* Clean SVG Line chart */}
                  <svg className="w-full h-full" viewBox="0 0 340 160">
                    <defs>
                      <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3D4436" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#3D4436" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Guideline grid */}
                    <line x1="0" y1="30" x2="340" y2="30" stroke="#F2EEE6" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="0" y1="80" x2="340" y2="80" stroke="#F2EEE6" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="0" y1="130" x2="340" y2="130" stroke="#F2EEE6" strokeWidth="1" strokeDasharray="3 3" />

                    {/* Area under line */}
                    <path
                      d="M 10 130 C 50 110, 80 140, 110 90 C 140 50, 180 120, 230 40 C 280 10, 310 50, 330 30 L 330 150 L 10 150 Z"
                      fill="url(#energyGrad)"
                    />

                    {/* Connected Smooth Spline line */}
                    <path
                      d="M 10 130 C 50 110, 80 140, 110 90 C 140 50, 180 120, 230 40 C 280 10, 310 50, 330 30"
                      fill="none"
                      stroke="#3D4436"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />

                    {/* Interactive Dot indicators on the spline nodes */}
                    <circle cx="10" cy="130" r="5" fill="#535D7E" stroke="white" strokeWidth="1.5" />
                    <circle cx="110" cy="90" r="5" fill="#C27D5F" stroke="white" strokeWidth="1.5" />
                    <circle cx="230" cy="40" r="5" fill="#60808F" stroke="white" strokeWidth="1.5" />
                    <circle cx="330" cy="30" r="5" fill="#3D4436" stroke="white" strokeWidth="1.5" />
                  </svg>
                </div>

                <div className="flex justify-between text-[10px] text-gray-400 font-mono px-2 mt-2">
                  <span>週一 (30%)</span>
                  <span>週三 (55%)</span>
                  <span>週五 (75%)</span>
                  <span>週日 (85%)</span>
                </div>
              </div>

              {/* Interactive Rune pulling section */}
              <div className="bg-white/40 border border-dashed border-zen-circle rounded-3xl p-6.5 text-center flex flex-col items-center">
                <div className="w-12 h-12 bg-zen-circle rounded-full flex items-center justify-center text-zen-dark mb-4 shadow-sm">
                  <Sparkles className="h-5 w-5" />
                </div>
                
                <h3 className="text-sm font-semibold text-zen-dark mb-2">每日符文導引</h3>
                <p className="text-xs text-gray-500 font-light leading-relaxed max-w-[280px] mb-5">
                  靜下心，深呼吸三次，然後點擊下方按鈕，抽取你今日的指引符文。
                </p>

                <button
                  onClick={handleDrawRune}
                  disabled={isDrawing}
                  className="bg-zen-dark text-white text-xs py-3 px-6 rounded-full font-medium hover:bg-opacity-90 active:scale-95 transition-all shadow-md flex items-center space-x-2"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>{isDrawing ? '正在感知符文...' : '抽取今日符文'}</span>
                </button>

                {/* Drawn Rune Reveal */}
                <AnimatePresence>
                  {drawnRune && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="mt-6 bg-white p-5 rounded-2xl border border-zen-circle w-full text-left relative overflow-hidden"
                    >
                      {/* Floating glowing background circle */}
                      <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-zen-circle/40 rounded-full blur-xl" />
                      
                      <div className="flex items-center space-x-3.5 mb-3">
                        <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-white text-base shadow ${drawnRune.color}`}>
                          {drawnRune.name}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-bold text-zen-dark">{drawnRune.name} · {drawnRune.direction}</h4>
                            <span className="text-[10px] font-mono bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">{drawnRune.symbol}</span>
                          </div>
                          <span className="text-[11px] text-gray-400 tracking-wide">{drawnRune.description}</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed font-light bg-zen-beige/35 p-3 rounded-xl border border-zen-circle/30">
                        {drawnRune.meaning}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
