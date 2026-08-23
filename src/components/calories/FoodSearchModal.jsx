import React, { useState } from 'react';
import { Search, Plus, Sparkles, Filter, Check } from 'lucide-react';
import Modal from '../common/Modal';
import { DEFAULT_FOOD_DATABASE } from '../../data/defaultFoods';

const CATEGORIES = ['Tất cả', 'Món nước', 'Món chính', 'Healthy', 'Trái cây', 'Ăn vặt', 'Đồ uống'];

export default function FoodSearchModal({ isOpen, onClose, onAddFood, currentMealLabel }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Custom food fields
  const [customName, setCustomName] = useState('');
  const [customCal, setCustomCal] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarb, setCustomCarb] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customUnit, setCustomUnit] = useState('1 phần');

  const filteredFoods = DEFAULT_FOOD_DATABASE.filter((item) => {
    const matchName = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = selectedCategory === 'Tất cả' || item.category === selectedCategory;
    return matchName && matchCat;
  });

  const handleSelectFood = (food) => {
    onAddFood({
      ...food,
      count: 1
    });
    onClose();
  };

  const handleCreateCustom = (e) => {
    e.preventDefault();
    if (!customName.trim() || !customCal) return;

    onAddFood({
      id: 'custom-' + Date.now(),
      name: customName.trim(),
      cal: parseInt(customCal, 10) || 0,
      protein: parseFloat(customProtein) || 0,
      carb: parseFloat(customCarb) || 0,
      fat: parseFloat(customFat) || 0,
      unit: customUnit.trim() || '1 phần',
      count: 1
    });

    // Reset
    setCustomName('');
    setCustomCal('');
    setCustomProtein('');
    setCustomCarb('');
    setCustomFat('');
    setIsCustomMode(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Thêm món vào ${currentMealLabel}`}>
      {/* Tab Switcher: Tìm kiếm có sẵn vs Tạo món tùy chỉnh */}
      <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 mb-4">
        <button
          onClick={() => setIsCustomMode(false)}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            !isCustomMode
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          🔍 Thư viện món ăn
        </button>
        <button
          onClick={() => setIsCustomMode(true)}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            isCustomMode
              ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          ✍️ Nhập món riêng
        </button>
      </div>

      {!isCustomMode ? (
        <div className="space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm phở, cơm tấm, bánh mì, chuối..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              autoFocus
            />
          </div>

          {/* Category Badges */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full whitespace-nowrap text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Food List */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredFoods.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                Không tìm thấy món phù hợp. Hãy chuyển sang tab "Nhập món riêng"!
              </div>
            ) : (
              filteredFoods.map((food) => (
                <div
                  key={food.id}
                  onClick={() => handleSelectFood(food)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500/80 cursor-pointer active:scale-[0.98] transition-all group"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                      {food.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                      <span>{food.unit}</span>
                      <span>•</span>
                      <span>P: {food.protein}g | C: {food.carb}g | F: {food.fat}g</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-amber-500 dark:text-amber-400">
                      {food.cal} kcal
                    </span>
                    <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                      <Plus className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Custom Food Input Form */
        <form onSubmit={handleCreateCustom} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tên món ăn / Đồ uống *
            </label>
            <input
              type="text"
              required
              placeholder="Vd: Canh khổ qua nhồi thịt..."
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Lượng Calo (kcal) *
              </label>
              <input
                type="number"
                required
                placeholder="Vd: 350"
                value={customCal}
                onChange={(e) => setCustomCal(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Đơn vị / Khẩu phần
              </label>
              <input
                type="text"
                placeholder="Vd: 1 bát / 1 đĩa"
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Macros Optional */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Thành phần dinh dưỡng (tùy chọn)
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-[10px] text-slate-400">Đạm (Protein - g)</span>
                <input
                  type="number"
                  step="0.1"
                  placeholder="0"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Carb (g)</span>
                <input
                  type="number"
                  step="0.1"
                  placeholder="0"
                  value={customCarb}
                  onChange={(e) => setCustomCarb(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Fat (g)</span>
                <input
                  type="number"
                  step="0.1"
                  placeholder="0"
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
          >
            Lưu & Thêm vào bữa ăn
          </button>
        </form>
      )}
    </Modal>
  );
}
