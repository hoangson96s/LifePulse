import React from 'react';
import { Plus, Trash2, Sun, Utensils, Moon, Coffee } from 'lucide-react';

const ICON_MAP = {
  breakfast: Sun,
  lunch: Utensils,
  dinner: Moon,
  snacks: Coffee
};

export default function MealCard({ mealKey, label, desc, items = [], onOpenAddModal, onRemoveItem }) {
  const Icon = ICON_MAP[mealKey] || Utensils;

  const totalMealCal = items.reduce((sum, item) => sum + (item.cal || 0) * (item.count || 1), 0);
  const totalMealProtein = items.reduce((sum, item) => sum + (item.protein || 0) * (item.count || 1), 0);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-3">
      {/* Header of Meal */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cal-50 dark:bg-cal-950/60 border border-cal-200 dark:border-cal-800 flex items-center justify-center text-cal-500">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              {label}
            </h4>
            <p className="text-[10px] text-slate-400">
              {totalMealCal > 0 ? `${totalMealCal} kcal • ${Math.round(totalMealProtein)}g đạm` : desc}
            </p>
          </div>
        </div>

        {/* Add food button */}
        <button
          onClick={() => onOpenAddModal(mealKey, label)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-100 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm món</span>
        </button>
      </div>

      {/* Item List */}
      {items.length > 0 ? (
        <div className="space-y-1.5 pt-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
            >
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {item.name}
                </span>
                <span className="text-[10px] text-slate-400 ml-1.5">
                  ({item.unit || '1 phần'})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-cal-500">
                  {item.cal} kcal
                </span>
                <button
                  onClick={() => onRemoveItem(mealKey, item.id)}
                  className="text-slate-400 hover:text-rose-500 p-0.5 transition-colors"
                  title="Xóa món"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          onClick={() => onOpenAddModal(mealKey, label)}
          className="py-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-400 text-[11px] cursor-pointer hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
        >
          Chưa có món nào. Chạm để ghi lại bữa ăn
        </div>
      )}
    </div>
  );
}
