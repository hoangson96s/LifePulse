import React from 'react';
import { Droplets, Utensils, Moon, Smile, Wind, ChevronRight, Plus, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { MOODS } from '../../data/defaultFoods';

export default function DailyOverview({ setActiveTab, onOpenSettings }) {
  const {
    profile,
    currentDayData,
    addWater,
    getDailyNutritionSummary,
    calculateHealthScore,
    streak
  } = useHealth();

  const healthScore = calculateHealthScore();
  const nut = getDailyNutritionSummary();
  const water = currentDayData.water || { current: 0, target: 2000 };
  const sleep = currentDayData.sleep || { duration: 0, quality: 'good' };
  const moodObj = MOODS.find((m) => m.key === currentDayData.mood?.moodKey);

  const waterPercent = Math.min(100, Math.round((water.current / (water.target || 2000)) * 100));
  const calPercent = Math.min(100, Math.round((nut.totalCal / (profile.calorieTarget || 2000)) * 100));
  const sleepPercent = Math.min(100, Math.round(((sleep.duration || 0) / (profile.sleepTarget || 8)) * 100));

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Welcome & Motivational Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-5 text-white shadow-xl shadow-emerald-950/20">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Chào ngày mới, {profile.name}! 👋
              </span>
              <h2 className="text-xl font-extrabold mt-0.5">
                Điểm Sức Khỏe: {healthScore}/100
              </h2>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center p-1">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              <span className="text-[11px] font-bold mt-0.5">{healthScore >= 80 ? 'Rất Tốt' : healthScore >= 50 ? 'Khá Tốt' : 'Cố Lên'}</span>
            </div>
          </div>

          {/* Progress Bar of Health Score */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-100 mb-1.5">
              <span>Tiến độ hoàn thành mục tiêu hôm nay</span>
              <span>{healthScore}%</span>
            </div>
            <div className="w-full h-2.5 bg-black/20 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-200 rounded-full transition-all duration-500"
                style={{ width: `${healthScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Grid Cards of 4 Main Pillars */}
      <div className="grid grid-cols-2 gap-3">
        {/* WATER CARD */}
        <div 
          onClick={() => setActiveTab('water')}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.98] relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-water-50 dark:bg-water-950/60 border border-water-200 dark:border-water-800 flex items-center justify-center text-water-500">
              <Droplets className="w-5 h-5" />
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                addWater(250);
              }}
              title="Cộng nhanh 250ml nước"
              className="w-7 h-7 rounded-full bg-water-500 text-white flex items-center justify-center hover:bg-water-600 active:scale-90 transition-transform shadow-sm shadow-water-500/30"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Nước uống</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {water.current} <span className="text-xs font-normal text-slate-400">/ {water.target}ml</span>
            </div>
          </div>

          {/* Mini progress */}
          <div className="mt-2 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-water-500 rounded-full transition-all duration-300"
              style={{ width: `${waterPercent}%` }}
            />
          </div>
        </div>

        {/* CALORIE CARD */}
        <div
          onClick={() => setActiveTab('calories')}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.98] relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-cal-50 dark:bg-cal-950/60 border border-cal-200 dark:border-cal-800 flex items-center justify-center text-cal-500">
              <Utensils className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cal-100 dark:bg-cal-950 text-cal-600 dark:text-cal-400">
              {calPercent}%
            </span>
          </div>

          <div className="mt-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Calo nạp</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {nut.totalCal} <span className="text-xs font-normal text-slate-400">/ {profile.calorieTarget} kcal</span>
            </div>
          </div>

          {/* Mini progress */}
          <div className="mt-2 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-cal-500 rounded-full transition-all duration-300"
              style={{ width: `${calPercent}%` }}
            />
          </div>
        </div>

        {/* SLEEP CARD */}
        <div
          onClick={() => setActiveTab('sleep')}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.98] relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-sleep-50 dark:bg-sleep-950/60 border border-sleep-200 dark:border-sleep-800 flex items-center justify-center text-sleep-500">
              <Moon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sleep-100 dark:bg-sleep-950 text-sleep-600 dark:text-sleep-400">
              {sleep.quality === 'great' ? 'Tuyệt vời' : sleep.quality === 'good' ? 'Tốt' : 'Cần ngủ thêm'}
            </span>
          </div>

          <div className="mt-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Giấc ngủ</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {sleep.duration || 0} <span className="text-xs font-normal text-slate-400">/ {profile.sleepTarget} giờ</span>
            </div>
          </div>

          <div className="mt-2 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-sleep-500 rounded-full transition-all duration-300"
              style={{ width: `${sleepPercent}%` }}
            />
          </div>
        </div>

        {/* MOOD CARD */}
        <div
          onClick={() => setActiveTab('mood')}
          className="group cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.98] relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-mood-50 dark:bg-mood-950/60 border border-mood-200 dark:border-mood-800 flex items-center justify-center text-mood-500">
              <Smile className="w-5 h-5" />
            </div>
            <span className="text-xl">
              {moodObj ? moodObj.emoji : '✨'}
            </span>
          </div>

          <div className="mt-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Tâm trạng</div>
            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5 truncate">
              {moodObj ? moodObj.label : 'Chưa ghi nhận'}
            </div>
          </div>

          <div className="mt-2 text-[11px] text-slate-400 font-medium">
            {currentDayData.mood?.tags?.length ? `${currentDayData.mood.tags.length} nhãn cảm xúc` : 'Chạm để đánh giá'}
          </div>
        </div>
      </div>

      {/* 3. Mindful Breathing Quick Action Banner */}
      <div
        onClick={() => setActiveTab('relax')}
        className="cursor-pointer rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/20 p-4 flex items-center justify-between hover:border-emerald-500/40 active:scale-[0.99] transition-all"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
            <Wind className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Thư giãn 1 phút (Bài tập thở 4-7-8)
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Giảm căng thẳng, giải tỏa âu lo với âm thanh thiên nhiên
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </div>

      {/* 4. Quick Nutrition Macro Breakdown */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Dinh dưỡng đa lượng hôm nay
          </h4>
          <span className="text-xs font-semibold text-slate-400">
            Còn lại: {nut.remainingCal} kcal
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40">
            <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">Đạm (Protein)</div>
            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{nut.totalProtein}g</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/40">
            <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">Tinh bột (Carb)</div>
            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{nut.totalCarb}g</div>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/40">
            <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">Chất béo (Fat)</div>
            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{nut.totalFat}g</div>
          </div>
        </div>
      </div>
    </div>
  );
}
