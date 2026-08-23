import React, { useState } from 'react';
import { HealthProvider, useHealth } from './context/HealthContext';
import Header from './components/common/Header';
import BottomNav from './components/common/BottomNav';
import DailyOverview from './components/dashboard/DailyOverview';
import WaterTracker from './components/water/WaterTracker';
import CalorieTracker from './components/calories/CalorieTracker';
import SleepTracker from './components/sleep/SleepTracker';
import MoodTracker from './components/mood/MoodTracker';
import BreathingTool from './components/relax/BreathingTool';
import WeeklyStats from './components/stats/WeeklyStats';
import SettingsModal from './components/settings/SettingsModal';
import QRModal from './components/common/QRModal';
import { BarChart3, LayoutGrid } from 'lucide-react';

function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'stats'
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isQROpen, setIsQROpen] = useState(false);

  const renderContent = () => {
    if (viewMode === 'stats') {
      return <WeeklyStats />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <DailyOverview setActiveTab={setActiveTab} onOpenSettings={() => setIsSettingsOpen(true)} />;
      case 'water':
        return <WaterTracker />;
      case 'calories':
        return <CalorieTracker />;
      case 'sleep':
        return <SleepTracker />;
      case 'mood':
        return <MoodTracker />;
      case 'relax':
        return <BreathingTool />;
      default:
        return <DailyOverview setActiveTab={setActiveTab} onOpenSettings={() => setIsSettingsOpen(true)} />;
    }
  };

  return (
    <div className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top App Header */}
      <Header
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenQR={() => setIsQROpen(true)}
      />

      {/* Main View Mode Selector (Hôm nay vs Báo cáo tuần) */}
      <div className="max-w-md w-full mx-auto px-4 pt-3 pb-1">
        <div className="flex rounded-2xl bg-slate-200/70 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setViewMode('daily')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              viewMode === 'daily'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Hôm Nay</span>
          </button>
          <button
            onClick={() => setViewMode('stats')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              viewMode === 'stats'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Thống Kê Tuần</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 pt-3 overflow-x-hidden">
        {renderContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      {viewMode === 'daily' && (
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      )}

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <QRModal
        isOpen={isQROpen}
        onClose={() => setIsQROpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <HealthProvider>
      <MainApp />
    </HealthProvider>
  );
}
