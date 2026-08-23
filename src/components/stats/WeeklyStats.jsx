import React from 'react';
import { BarChart3, TrendingUp, Award, Calendar } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { getLast7Days } from '../../utils/dateUtils';
import { MOODS } from '../../data/defaultFoods';

export default function WeeklyStats() {
  const { allDaysData, profile, streak } = useHealth();
  const last7Days = getLast7Days();

  // Extract water and cal stats for 7 days
  const waterGoal = profile.waterTarget || 2000;
  const calGoal = profile.calorieTarget || 2000;
  const sleepGoal = profile.sleepTarget || 8;

  const stats = last7Days.map((day) => {
    const data = allDaysData[day.key] || {};
    const water = data.water?.current || 0;
    
    // Cal
    let cal = 0;
    if (data.meals) {
      Object.values(data.meals).forEach((list) => {
        (list || []).forEach((item) => {
          cal += (item.cal || 0) * (item.count || 1);
        });
      });
    }

    const sleep = data.sleep?.duration || 0;
    const moodKey = data.mood?.moodKey;
    const moodObj = MOODS.find((m) => m.key === moodKey);

    return {
      label: day.label,
      fullDate: day.fullDate,
      water,
      waterPercent: Math.min(100, Math.round((water / waterGoal) * 100)),
      cal,
      calPercent: Math.min(100, Math.round((cal / calGoal) * 100)),
      sleep,
      sleepPercent: Math.min(100, Math.round((sleep / sleepGoal) * 100)),
      moodEmoji: moodObj?.emoji || '—'
    };
  });

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Header Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-5 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-400">
            <BarChart3 className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Xu Hướng 7 Ngày Qua</span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-300">
            Chuỗi {streak} ngày 🔥
          </span>
        </div>
        <h3 className="text-xl font-bold mt-2">
          Báo Cáo Sức Khỏe Tuần
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Theo dõi mức độ ổn định và tiến bộ của bạn qua từng ngày.
        </p>
      </div>

      {/* 2. Water Weekly Chart */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-water-600 dark:text-water-400">
            Lượng Nước Uống (Mục tiêu: {waterGoal}ml)
          </h4>
        </div>

        <div className="grid grid-cols-7 gap-1.5 pt-4 items-end min-h-[120px]">
          {stats.map((s, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">
                {s.water > 0 ? `${s.water}` : ''}
              </span>
              <div className="w-full max-w-[28px] h-20 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden flex flex-col justify-end p-0.5">
                <div
                  className="w-full bg-water-500 rounded-md transition-all duration-500"
                  style={{ height: `${s.waterPercent}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Calories Weekly Chart */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cal-600 dark:text-cal-400">
            Năng Lượng Calo (Mục tiêu: {calGoal} kcal)
          </h4>
        </div>

        <div className="grid grid-cols-7 gap-1.5 pt-4 items-end min-h-[120px]">
          {stats.map((s, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">
                {s.cal > 0 ? `${s.cal}` : ''}
              </span>
              <div className="w-full max-w-[28px] h-20 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden flex flex-col justify-end p-0.5">
                <div
                  className="w-full bg-cal-500 rounded-md transition-all duration-500"
                  style={{ height: `${s.calPercent}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Sleep & Mood Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Sleep stats */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-3.5 shadow-sm space-y-2">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-sleep-600 dark:text-sleep-400">
            Giấc Ngủ (Giờ)
          </h4>
          <div className="space-y-1.5">
            {stats.slice(-4).map((s, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">{s.label}</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{s.sleep > 0 ? `${s.sleep}h` : '—'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mood history */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-3.5 shadow-sm space-y-2">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-mood-600 dark:text-mood-400">
            Tâm Trạng
          </h4>
          <div className="space-y-1.5">
            {stats.slice(-4).map((s, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">{s.label}</span>
                <span className="text-base">{s.moodEmoji}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
