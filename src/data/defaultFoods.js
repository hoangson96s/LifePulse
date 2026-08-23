// Danh sách món ăn Việt Nam & đồ uống phổ biến có sẵn lượng calo và macros

export const DEFAULT_FOOD_DATABASE = [
  // Bữa sáng & Món nước
  { id: 'pho-bo', name: 'Phở bò tái nạm', cal: 450, unit: '1 tô', protein: 22, carb: 65, fat: 12, category: 'Món nước' },
  { id: 'pho-ga', name: 'Phở gà', cal: 390, unit: '1 tô', protein: 24, carb: 60, fat: 8, category: 'Món nước' },
  { id: 'bun-bo-hue', name: 'Bún bò Huế', cal: 520, unit: '1 tô', protein: 28, carb: 68, fat: 16, category: 'Món nước' },
  { id: 'bun-cha', name: 'Bún chả Hà Nội', cal: 560, unit: '1 phần', protein: 30, carb: 70, fat: 18, category: 'Món chính' },
  { id: 'banh-mi-thit', name: 'Bánh mì thịt chả pate', cal: 380, unit: '1 ổ', protein: 16, carb: 45, fat: 14, category: 'Bánh mì' },
  { id: 'banh-mi-trung', name: 'Bánh mì ốp la (2 trứng)', cal: 350, unit: '1 ổ', protein: 14, carb: 42, fat: 15, category: 'Bánh mì' },
  { id: 'xoi-ga', name: 'Xôi gà xé', cal: 480, unit: '1 hộp', protein: 20, carb: 75, fat: 12, category: 'Món sáng' },
  { id: 'chao-ga', name: 'Cháo gà', cal: 280, unit: '1 tô', protein: 18, carb: 40, fat: 5, category: 'Món nước' },
  { id: 'hu-tiu-nam-vang', name: 'Hủ tiếu Nam Vang', cal: 420, unit: '1 tô', protein: 20, carb: 62, fat: 10, category: 'Món nước' },
  
  // Cơm & Món chính
  { id: 'com-tam-suon-trung', name: 'Cơm tấm sườn ốp la', cal: 620, unit: '1 đĩa', protein: 32, carb: 75, fat: 22, category: 'Món chính' },
  { id: 'com-ga-xoi-mo', name: 'Cơm gà xối mỡ', cal: 680, unit: '1 đĩa', protein: 34, carb: 80, fat: 26, category: 'Món chính' },
  { id: 'com-trang', name: 'Cơm trắng', cal: 130, unit: '1 chén (100g)', protein: 3, carb: 28, fat: 0.3, category: 'Món chính' },
  { id: 'thit-kho-trung', name: 'Thịt kho tàu + 1 trứng', cal: 320, unit: '1 phần nhỏ', protein: 20, carb: 4, fat: 25, category: 'Món mặn' },
  { id: 'ca-kho-to', name: 'Cá hú kho tộ', cal: 210, unit: '1 khúc', protein: 24, carb: 6, fat: 10, category: 'Món mặn' },
  { id: 'canh-chua-ca', name: 'Canh chua cá', cal: 140, unit: '1 tô canh', protein: 14, carb: 12, fat: 3, category: 'Canh' },
  { id: 'rau-muong-xao-toi', name: 'Rau muống xào tỏi', cal: 95, unit: '1 đĩa', protein: 3, carb: 8, fat: 6, category: 'Rau củ' },
  
  // Healthy & Gym
  { id: 'uc-ga-ap-chao', name: 'Ức gà áp chảo (150g)', cal: 220, unit: '150g', protein: 42, carb: 0, fat: 5, category: 'Healthy' },
  { id: 'trung-luoc', name: 'Trứng gà luộc', cal: 75, unit: '1 quả', protein: 6.5, carb: 0.6, fat: 5, category: 'Healthy' },
  { id: 'khoai-lang-luoc', name: 'Khoai lang luộc', cal: 120, unit: '1 củ vừa (140g)', protein: 2, carb: 28, fat: 0.2, category: 'Healthy' },
  { id: 'salad-uc-ga', name: 'Salad ức gà dầu giấm', cal: 260, unit: '1 đĩa', protein: 28, carb: 14, fat: 10, category: 'Healthy' },
  { id: 'yen-mach-sua-chua', name: 'Yến mạch + Sữa chua không đường', cal: 210, unit: '1 hũ + 30g yến mạch', protein: 10, carb: 35, fat: 3, category: 'Healthy' },
  { id: 'sua-chua-hy-lap', name: 'Sữa chua Hy Lạp', cal: 100, unit: '1 hũ 100g', protein: 10, carb: 4, fat: 5, category: 'Healthy' },
  
  // Trái cây & Ăn vặt
  { id: 'chuoi', name: 'Chuối già', cal: 90, unit: '1 trái', protein: 1.1, carb: 23, fat: 0.3, category: 'Trái cây' },
  { id: 'tao-tay', name: 'Táo tươi', cal: 80, unit: '1 quả vừa', protein: 0.5, carb: 20, fat: 0.3, category: 'Trái cây' },
  { id: 'du-du', name: 'Đu đủ chín', cal: 70, unit: '1 miếng (150g)', protein: 0.8, carb: 16, fat: 0.2, category: 'Trái cây' },
  { id: 'banh-trang-tron', name: 'Bánh tráng trộn', cal: 320, unit: '1 bịch vừa', protein: 6, carb: 48, fat: 12, category: 'Ăn vặt' },
  { id: 'goi-cuon-tom-thit', name: 'Gỏi cuốn tôm thịt', cal: 80, unit: '1 cuốn', protein: 5, carb: 11, fat: 1.5, category: 'Ăn vặt' },
  
  // Đồ uống
  { id: 'cafe-sua-da', name: 'Cà phê sữa đá', cal: 180, unit: '1 ly', protein: 3, carb: 28, fat: 6, category: 'Đồ uống' },
  { id: 'cafe-den-da', name: 'Cà phê đen đá không đường', cal: 10, unit: '1 ly', protein: 0.5, carb: 1, fat: 0, category: 'Đồ uống' },
  { id: 'tra-sua-tran-chau', name: 'Trà sữa trân châu 50% đường', cal: 350, unit: '1 ly vừa', protein: 4, carb: 65, fat: 9, category: 'Đồ uống' },
  { id: 'nuoc-dua-tuoi', name: 'Nước dừa tươi', cal: 45, unit: '1 trái', protein: 0.5, carb: 9, fat: 0.5, category: 'Đồ uống' },
  { id: 'tra-dao-cam-sa', name: 'Trà đào cam sả', cal: 140, unit: '1 ly', protein: 0.5, carb: 34, fat: 0.2, category: 'Đồ uống' },
  { id: 'nuoc-ep-cam', name: 'Nước ép cam tươi nguyên chất', cal: 110, unit: '1 ly (250ml)', protein: 2, carb: 25, fat: 0.5, category: 'Đồ uống' }
];

export const MEAL_TYPES = [
  { key: 'breakfast', label: 'Bữa sáng', icon: 'Sun', desc: 'Nạp năng lượng khởi đầu ngày mới' },
  { key: 'lunch', label: 'Bữa trưa', icon: 'Utensils', desc: 'Bữa chính tiếp thêm sức lực' },
  { key: 'dinner', label: 'Bữa tối', icon: 'Moon', desc: 'Bữa ăn nhẹ nhàng, đủ chất' },
  { key: 'snacks', label: 'Ăn vặt & Phụ', icon: 'Coffee', desc: 'Trái cây, hạt, sinh tố, nước ép' }
];

export const MOODS = [
  { key: 'great', label: 'Rất vui', emoji: '😄', color: 'from-emerald-400 to-teal-500', score: 5 },
  { key: 'peaceful', label: 'Bình yên', emoji: '😌', color: 'from-blue-400 to-cyan-500', score: 4 },
  { key: 'neutral', label: 'Bình thường', emoji: '😐', color: 'from-amber-400 to-yellow-500', score: 3 },
  { key: 'tired', label: 'Mệt mỏi', emoji: '🥱', color: 'from-purple-400 to-indigo-500', score: 2 },
  { key: 'stressed', label: 'Căng thẳng', emoji: '😫', color: 'from-rose-400 to-red-500', score: 1 }
];

export const MOOD_TAGS = [
  'Công việc 💼',
  'Gia đình 🏠',
  'Tình cảm ❤️',
  'Bạn bè 👥',
  'Thể thao 🏃‍♂️',
  'Thời tiết 🌤️',
  'Sức khỏe 🍎',
  'Học tập 📚',
  'Tài chính 💰',
  'Nghỉ ngơi 🛋️'
];
