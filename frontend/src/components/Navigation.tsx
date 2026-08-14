import React from 'react';
import { Home, BookOpen, Calendar, Settings } from 'lucide-react';

export type TabType = 'home' | 'chalisa' | 'calendar' | 'settings';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  completedToday: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  completedToday
}) => {
  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'chalisa' as TabType, label: 'Chalisa', icon: BookOpen, badge: !completedToday },
    { id: 'calendar' as TabType, label: 'Calendar', icon: Calendar },
    { id: 'settings' as TabType, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="relative z-20 w-full glass-panel border-t border-[#d4af37]/15 py-2.5 px-4 flex justify-around items-center select-none shadow-[0_-5px_15px_rgba(0,0,0,0.5)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="flex flex-col items-center justify-center relative py-1 px-3.5 rounded-xl transition-all duration-300 transform active:scale-95 cursor-pointer group"
          >
            {/* Active Highlight Ring behind icon */}
            {isActive && (
              <div className="absolute inset-0 bg-[#d4af37]/5 border border-[#d4af37]/10 rounded-xl filter blur-[1px] pointer-events-none" />
            )}

            <div className="relative">
              <Icon 
                size={18} 
                className={`transition-colors duration-200 ${
                  isActive 
                    ? 'text-[#f9d976] filter drop-shadow-[0_0_4px_rgba(212,175,55,0.4)]' 
                    : 'text-[#bda697] group-hover:text-[#f4eae1]'
                }`} 
              />
              
              {/* Challenge badge indicator for daily readings */}
              {tab.badge && (
                <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#58181a] border border-[#f9d976] animate-pulse" />
              )}
            </div>

            <span 
              className={`text-[9px] mt-1 font-semibold tracking-wider uppercase transition-colors duration-200 ${
                isActive 
                  ? 'text-[#f9d976]' 
                  : 'text-[#bda697] group-hover:text-[#f4eae1]'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
