import React from 'react';
import { Flame, Settings, Moon, Sun, QrCode, Cloud, CloudCheck, Loader2 } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { formatVietnameseDate } from '../../utils/dateUtils';

export default function Header({ onOpenSettings, onOpenQR }) {
  const { profile, toggleTheme, streak, calculateHealthScore, syncState, manualSyncNow } = useHealth();
  const healthScore = calculateHealthScore();

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 pt-3 pb-3 transition-colors duration-200 safe-pt">
      <div className="flex items-center justify-between max-w-md mx-auto">
        {/* Left: App Logo & Date */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-md shadow-emerald-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 dark:bg-slate-950 rounded-[14px] flex items-center justify-center">
              <span className="text-xl">🌿</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold tracking-tight bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent">
                LifePulse
              </h1>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                {healthScore}%
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {formatVietnameseDate(new Date())}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          {/* Cloud Sync Status Indicator */}
          <button
            onClick={syncState.isConnected ? manualSyncNow : onOpenSettings}
            title={
              syncState.isConnected
                ? 'Đã kết nối đồng bộ Đám mây (Chạm để đồng bộ ngay)'
                : 'Chưa bật đồng bộ đám mây (Chạm để bật)'
            }
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              syncState.isConnected
                ? 'text-emerald-500 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            {syncState.isSyncing ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
            ) : syncState.isConnected ? (
              <Cloud className="w-4 h-4 fill-emerald-500 text-emerald-500" />
            ) : (
              <Cloud className="w-4 h-4 opacity-50" />
            )}
          </button>

          {/* Streak Badge */}
          <div 
            title={`Chuỗi ${streak} ngày rèn luyện liên tục`}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 font-bold text-xs shadow-sm"
          >
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-bounce" />
            <span>{streak}d</span>
          </div>

          {/* QR Code button */}
          <button
            onClick={onOpenQR}
            title="Quét mã QR kết nối điện thoại"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <QrCode className="w-4 h-4" />
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={toggleTheme}
            title="Chuyển Sáng / Tối"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {profile.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Settings Modal Button */}
          <button
            onClick={onOpenSettings}
            title="Cài đặt & Đồng bộ"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
