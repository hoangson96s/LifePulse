import React, { useState, useEffect } from 'react';
import { Moon, Sun, Sparkles, Clock, BedDouble, Info, Check } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { calculateSleepDuration } from '../../utils/dateUtils';

const SLEEP_QUALITIES = [
  { key: 'great', label: 'Tuyệt vời', desc: 'Ngủ sâu, thức dậy sảng khoái', emoji: '🌟', color: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' },
  { key: 'good', label: 'Tốt', desc: 'Đủ giấc, tinh thần ổn định', emoji: '😊', color: 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400' },
  { key: 'fair', label: 'Bình thường', desc: 'Hơi chập chờn, tỉnh giấc giữa đêm', emoji: '😐', color: 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400' },
  { key: 'poor', label: 'Thiếu ngủ', desc: 'Ngủ ít, mệt mỏi khi thức dậy', emoji: '🥱', color: 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400' }
];

export default function SleepTracker() {
  const { currentDayData, updateSleep, profile } = useHealth();
  const sleep = currentDayData.sleep || { bedTime: '23:00', wakeTime: '06:30', duration: 7.5, quality: 'good', note: '' };

  const [bedTime, setBedTime] = useState(sleep.bedTime || '23:00');
  const [wakeTime, setWakeTime] = useState(sleep.wakeTime || '06:30');
  const [quality, setQuality] = useState(sleep.quality || 'good');
  const [note, setNote] = useState(sleep.note || '');

  // Calculate live duration
  const duration = calculateSleepDuration(bedTime, wakeTime);
  const target = profile.sleepTarget || 8;
  const percent = Math.min(100, Math.round((duration / target) * 100));

  const handleSave = () => {
    updateSleep(bedTime, wakeTime, quality, note);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Sleep Summary Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border border-slate-800 p-5 text-white shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sleep-400">
            <Moon className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Nhật Ký Giấc Ngủ</span>
          </div>
          <span className="text-xs text-indigo-300">
            Mục tiêu: {target} giờ
          </span>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="text-3xl font-black tracking-tight text-white">
              {duration} <span className="text-base font-medium text-slate-300">tiếng</span>
            </div>
            <p className="text-xs text-indigo-200 mt-1">
              {duration >= 7 && duration <= 9
                ? '✨ Thời lượng ngủ lý tưởng để phục hồi cơ thể'
                : duration < 7
                ? '⚠️ Ngủ ít hơn khuyến nghị (nên ngủ đủ 7-8h)'
                : '💤 Bạn đã có giấc ngủ rất dài'}
            </p>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex flex-col items-center justify-center">
            <span className="text-base font-extrabold text-indigo-300">{percent}%</span>
            <span className="text-[9px] text-slate-300 uppercase font-semibold">Chỉ tiêu</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* 2. Sleep Time Selector Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Thời Gian Đi Ngủ & Thức Dậy
        </h4>

        <div className="grid grid-cols-2 gap-3">
          {/* Bedtime */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80">
            <div className="flex items-center gap-1.5 text-xs text-indigo-500 dark:text-indigo-400 font-semibold mb-1.5">
              <BedDouble className="w-4 h-4" />
              <span>Giờ đi ngủ</span>
            </div>
            <input
              type="time"
              value={bedTime}
              onChange={(e) => {
                setBedTime(e.target.value);
                updateSleep(e.target.value, wakeTime, quality, note);
              }}
              className="w-full text-base font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Waketime */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80">
            <div className="flex items-center gap-1.5 text-xs text-amber-500 font-semibold mb-1.5">
              <Sun className="w-4 h-4" />
              <span>Giờ thức dậy</span>
            </div>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => {
                setWakeTime(e.target.value);
                updateSleep(bedTime, e.target.value, quality, note);
              }}
              className="w-full text-base font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* 3. Sleep Quality Assessment */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Chất Lượng Giấc Ngủ
        </h4>

        <div className="grid grid-cols-2 gap-2.5">
          {SLEEP_QUALITIES.map((item) => {
            const isSelected = quality === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setQuality(item.key);
                  updateSleep(bedTime, wakeTime, item.key, note);
                }}
                className={`p-3 rounded-2xl border text-left transition-all active:scale-95 ${
                  isSelected
                    ? `${item.color} font-bold shadow-sm`
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{item.emoji}</span>
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
                <div className="text-xs font-bold mt-1.5">{item.label}</div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Sleep Note / Dream journal */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Ghi Chú Giấc Mơ Hoặc Cảm Giác Sau Khi Thức
        </h4>
        <textarea
          rows={2}
          placeholder="Vd: Thức dậy thấy tỉnh táo, không bị đau đầu..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={handleSave}
          className="w-full p-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white resize-none"
        />
      </div>

      {/* 5. Healthy Sleep Hygiene Tip */}
      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-900 dark:text-indigo-200">
          <span className="font-bold">Bí quyết ngủ ngon: </span>
          Ngưng sử dụng màn hình điện thoại/máy tính trước khi ngủ ít nhất 30 phút để hormone Melatonin tự nhiên tiết ra hiệu quả.
        </div>
      </div>
    </div>
  );
}
