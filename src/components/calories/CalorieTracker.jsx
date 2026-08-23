import React, { useState } from 'react';
import { Utensils, Sparkles, Plus, Flame, PieChart, Info } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { MEAL_TYPES } from '../../data/defaultFoods';
import MealCard from './MealCard';
import FoodSearchModal from './FoodSearchModal';

export default function CalorieTracker() {
  const { currentDayData, addFoodToMeal, removeFoodFromMeal, getDailyNutritionSummary, profile } = useHealth();
  const [modalState, setModalState] = useState({ isOpen: false, mealKey: 'breakfast', mealLabel: 'Bữa sáng' });

  const nut = getDailyNutritionSummary();
  const calTarget = profile.calorieTarget || 2000;
  const calConsumed = nut.totalCal;
  const calRemaining = nut.remainingCal;
  const percent = Math.min(100, Math.round((calConsumed / calTarget) * 100));

  const handleOpenAddModal = (mealKey, label) => {
    setModalState({ isOpen: true, mealKey, mealLabel: label });
  };

  const handleCloseModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleAddFood = (foodItem) => {
    addFoodToMeal(modalState.mealKey, foodItem);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Main Calorie Dashboard Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-5 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-cal-400">
            <Flame className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Nhật Ký Dinh Dưỡng</span>
          </div>
          <span className="text-xs text-slate-400">
            Mục tiêu: {calTarget} kcal
          </span>
        </div>

        {/* Big Ring / Progress Visual */}
        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <div className="text-3xl font-black tracking-tight text-white">
              {calConsumed}
              <span className="text-sm font-semibold text-slate-400 ml-1">kcal đã nạp</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {calRemaining > 0
                ? `Còn lại ${calRemaining} kcal có thể nạp`
                : `⚡ Bạn đã đạt/vượt mức calo tiêu chuẩn`}
            </p>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-cal-500/10 border border-cal-500/30 flex flex-col items-center justify-center">
            <span className="text-base font-extrabold text-cal-400">{percent}%</span>
            <span className="text-[9px] text-slate-400 uppercase font-semibold">Đã đạt</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              calConsumed > calTarget
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-cal-400 to-amber-400'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Macros Breakdown Bar */}
        <div className="mt-5 grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80">
          <div className="text-center">
            <span className="text-[10px] text-slate-400">Đạm (Protein)</span>
            <div className="text-sm font-bold text-blue-400 mt-0.5">{nut.totalProtein}g</div>
          </div>
          <div className="text-center">
            <span className="text-[10px] text-slate-400">Tinh bột (Carb)</span>
            <div className="text-sm font-bold text-amber-400 mt-0.5">{nut.totalCarb}g</div>
          </div>
          <div className="text-center">
            <span className="text-[10px] text-slate-400">Chất béo (Fat)</span>
            <div className="text-sm font-bold text-rose-400 mt-0.5">{nut.totalFat}g</div>
          </div>
        </div>
      </div>

      {/* 2. 4 Meal Groups */}
      <div className="space-y-3">
        {MEAL_TYPES.map((meal) => (
          <MealCard
            key={meal.key}
            mealKey={meal.key}
            label={meal.label}
            desc={meal.desc}
            items={currentDayData.meals?.[meal.key] || []}
            onOpenAddModal={handleOpenAddModal}
            onRemoveItem={removeFoodFromMeal}
          />
        ))}
      </div>

      {/* 3. Nutrition Tip */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-200">
          <span className="font-bold">Lời khuyên ăn uống lành mạnh: </span>
          Ưu tiên bổ sung đủ chất đạm (1.2g - 1.6g trên mỗi kg thể trọng) và rau xanh để giữ no lâu và duy trì khối cơ.
        </div>
      </div>

      {/* Food Search Modal */}
      <FoodSearchModal
        isOpen={modalState.isOpen}
        onClose={handleCloseModal}
        onAddFood={handleAddFood}
        currentMealLabel={modalState.mealLabel}
      />
    </div>
  );
}
