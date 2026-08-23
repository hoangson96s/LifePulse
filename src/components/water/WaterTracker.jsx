import React, { useState } from 'react';
import { Droplets, Plus, Trash2, RotateCcw, Sparkles, Info, Check } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';

const PRESET_AMOUNTS = [
  { amount: 150, label: 'Tách trà', icon: '🍵' },
  { amount: 250, label: 'Ly nước', icon: '🥛' },
  { amount: 330, label: 'Chai vừa', icon: '🥤' },
  { amount: 500, label: 'Bình lớn', icon: '💧' },
];

const WATER_TIPS = [
  'Uống 1 ly nước ấm ngay khi thức dậy giúp đánh thức các cơ quan nội tạng.',
  'Uống nước trước bữa ăn 30 phút hỗ trợ tiêu hóa tốt hơn.',
  'Khi cảm thấy uể oải lúc làm việc, hãy uống ngay 1 ly nước lọc mát.',
  'Uống từng ngụm nhỏ giúp cơ thể hấp thu nước hiệu quả nhất.'
];

export default function WaterTracker() {
  const { currentDayData, addWater, removeWaterLog, resetWater, profile } = useHealth();
  const [customAmount, setCustomAmount] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);

  const water = currentDayData.water || { current: 0, target: profile.waterTarget || 2000, logs: [] };
  const target = water.target || 2000;
  const current = water.current || 0;
  const percent = Math.min(100, Math.round((current / target) * 100));
  const remaining = Math.max(0, target - current);

  const handleCustomAdd = (e) => {
    e.preventDefault();
    const val = parseInt(customAmount, 10);
    if (!isNaN(val) && val > 0) {
      addWater(val);
      setCustomAmount('');
      setShowCustomModal(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Main Water Tank / Glass Display */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 text-white text-center shadow-xl">
        <div className="flex items-center justify-between text-xs font-semibold text-water-300 mb-2">
          <span className="flex items-center gap-1">
            <Droplets className="w-4 h-4 text-water-400" />
            Mục tiêu: {target}ml
          </span>
          <button
            onClick={() => {
              if (confirm('Bạn có muốn đặt lại lượng nước hôm nay về 0ml?')) {
                resetWater();
              }
            }}
            className="flex items-center gap-1 text-slate-400 hover:text-rose-400 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>

        {/* Visual Animated Water Tank */}
        <div className="relative mx-auto my-3 w-40 h-52 rounded-3xl border-4 border-water-400/40 bg-slate-800/50 backdrop-blur-md overflow-hidden shadow-inner flex flex-col justify-end">
          {/* Animated Water Level Fill */}
          <div
            className="w-full bg-gradient-to-t from-water-600 via-water-500 to-cyan-400 transition-all duration-700 relative flex items-center justify-center"
            style={{ height: `${percent}%` }}
          >
            {/* Wave effect at top of water */}
            <div className="absolute top-0 left-0 right-0 h-4 -mt-2 opacity-50 bg-white/40 blur-[1px] animate-pulse" />
          </div>

          {/* Centered Numbers Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 drop-shadow-md">
            <span className="text-4xl font-black tracking-tight text-white">
              {percent}%
            </span>
            <span className="text-sm font-semibold text-white/90 mt-1">
              {current} <span className="text-xs font-normal">ml</span>
            </span>
            {remaining > 0 ? (
              <span className="text-[10px] text-water-200 mt-0.5 bg-black/40 px-2 py-0.5 rounded-full">
                Còn thiếu {remaining}ml
              </span>
            ) : (
              <span className="text-[10px] text-emerald-300 font-bold mt-0.5 bg-emerald-950/70 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Check className="w-3 h-3" /> Đạt chỉ tiêu!
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-300 max-w-xs mx-auto">
          {percent >= 100
            ? '🎉 Xuất sắc! Bạn đã bổ sung đủ lượng nước cơ thể cần cho ngày hôm nay.'
            : `Hãy tiếp tục duy trì! Bạn chỉ còn ${remaining}ml nữa là đạt mục tiêu.`}
        </p>
      </div>

      {/* 2. Quick Add Buttons Grid */}
      <div className="grid grid-cols-4 gap-2">
        {PRESET_AMOUNTS.map((preset) => (
          <button
            key={preset.amount}
            onClick={() => addWater(preset.amount)}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-water-400 dark:hover:border-water-500 active:scale-95 transition-all shadow-sm group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">
              {preset.icon}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              +{preset.amount}ml
            </span>
            <span className="text-[10px] text-slate-400 font-medium truncate">
              {preset.label}
            </span>
          </button>
        ))}
      </div>

      {/* Custom Add Button */}
      <button
        onClick={() => setShowCustomModal(true)}
        className="w-full py-2.5 px-4 rounded-2xl bg-water-50 dark:bg-water-950/40 border border-water-200 dark:border-water-800 text-water-600 dark:text-water-400 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-water-100 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Thêm số lượng tùy chọn (ml)
      </button>

      {/* Custom Input Modal */}
      {showCustomModal && (
        <form onSubmit={handleCustomAdd} className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex gap-2">
          <input
            type="number"
            placeholder="Nhập số ml (vd: 400)..."
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="flex-1 px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-water-500 text-slate-900 dark:text-white"
            autoFocus
          />
          <button
            type="submit"
            className="px-4 py-2 bg-water-500 text-white rounded-xl text-xs font-bold hover:bg-water-600 transition-colors"
          >
            Thêm
          </button>
          <button
            type="button"
            onClick={() => setShowCustomModal(false)}
            className="px-3 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
          >
            Hủy
          </button>
        </form>
      )}

      {/* 3. Water Intake History */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Lịch sử uống nước hôm nay
          </h4>
          <span className="text-xs text-slate-400 font-medium">
            {water.logs.length} lần uống
          </span>
        </div>

        {water.logs.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            <Droplets className="w-8 h-8 mx-auto mb-1.5 opacity-30 text-water-400" />
            Chưa có ghi nhận nào. Chạm vào các nút ở trên để bắt đầu!
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {water.logs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-water-100 dark:bg-water-950 text-water-600 dark:text-water-400 flex items-center justify-center font-bold">
                    💧
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      +{log.amount} ml
                    </span>
                    <span className="text-[11px] text-slate-400 ml-2">
                      {log.time}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeWaterLog(log.id)}
                  className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                  title="Xóa mốc này"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Healthy Hydration Tip Card */}
      <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200/60 dark:border-cyan-900/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs text-cyan-900 dark:text-cyan-200">
          <span className="font-bold">Mẹo bổ sung nước: </span>
          {WATER_TIPS[Math.floor(Math.random() * WATER_TIPS.length)]}
        </div>
      </div>
    </div>
  );
}
