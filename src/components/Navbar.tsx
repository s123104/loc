import { Home, Compass, Plus, FileText, User } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onPlusClick: () => void;
}

export default function Navbar({ currentTab, setCurrentTab, onPlusClick }: NavbarProps) {
  const tabs = [
    { id: 'home', label: '首頁', icon: Home },
    { id: 'explore', label: '探索', icon: Compass },
    { id: 'plus', label: '', icon: null }, // Spacer for floating action button
    { id: 'journal', label: '日誌', icon: FileText },
    { id: 'profile', label: '我的', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-zen-circle z-30 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.02)]">
      <div className="max-w-md mx-auto relative flex justify-around items-center h-16 px-4">
        {tabs.map((tab, idx) => {
          if (tab.id === 'plus') {
            return (
              <div key="plus-btn" className="relative -top-5 w-14 h-14">
                <button
                  onClick={onPlusClick}
                  className="absolute left-1/2 -translate-x-1/2 bg-zen-dark hover:scale-105 active:scale-95 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform"
                  aria-label="新增工作、習慣或目標"
                >
                  <Plus className="h-7 w-7" />
                </button>
              </div>
            );
          }

          const IconComponent = tab.icon!;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className="flex flex-col items-center justify-center w-14 h-full text-center transition-colors group"
            >
              <IconComponent
                className={`h-5 w-5 mb-1 transition-transform group-active:scale-90 ${
                  isActive ? 'text-zen-dark scale-105' : 'text-gray-400 group-hover:text-gray-600'
                }`}
              />
              <span
                className={`text-[10px] tracking-wider transition-colors ${
                  isActive ? 'text-zen-dark font-medium' : 'text-gray-400 group-hover:text-gray-600'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
