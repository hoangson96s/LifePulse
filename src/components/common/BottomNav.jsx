import React from 'react';
import { Home, Droplets, Utensils, Moon, Smile, Wind } from 'lucide-react';
import { soundManager } from '../../utils/soundEffects';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tổng quan', icon: Home },
  { id: 'water', label: 'Nước', icon: Droplets, color: 'text-water-500' },
  { id: 'calories', label: 'Calo', icon: Utensils, color: 'text-cal-500' },
  { id: 'sleep', label: 'Giấc ngủ', icon: Moon, color: 'text-sleep-500' },
  { id: 'mood', label: 'Tâm trạng', icon: Smile, color: 'text-mood-500' },
  { id: 'relax', label: 'Thư giãn', icon: Wind, color: 'text-emerald-500' }
];

export default function BottomNav({ activeTab, setActiveTab }) {
  const handleSelect = (id) => {
    soundManager.hapticFeedback([15]);
    setActiveTab(id);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 safe-pb shadow-lg">
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 font-bold scale-105 bg-emerald-50/80 dark:bg-emerald-950/40'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                {isActive && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight font-medium">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
