# 🌿 LifePulse - Sống Khỏe Mỗi Ngày

> Ứng dụng theo dõi sức khỏe, calo, nước uống, giấc ngủ, tâm trạng và thư giãn hàng ngày tối ưu 100% cho màn hình điện thoại di động (Mobile PWA & Cloud Sync).

---

## 🌟 Các Tính Năng Nổi Bật

- 💧 **Theo Dõi Nước Uống (Water Tracker):** Hoạt họa sóng nước sinh động, nút cộng nhanh 1 chạm (+150ml, +250ml, +330ml, +500ml), âm thanh giọt nước và pháo hoa khi đạt chỉ tiêu.
- 🍲 **Nhật Ký Bữa Ăn & Calo (Calorie Counter):** Quản lý 4 bữa ăn (Sáng, Trưa, Tối, Ăn vặt), tích hợp sẵn cơ sở dữ liệu món ăn Việt Nam (Phở, Cơm tấm, Bún bò, Bánh mì, Cà phê sữa...) với hàm lượng Calo và Macros (Đạm - Protein, Tinh bột - Carb, Chất béo - Fat).
- 🌙 **Theo Dõi Giấc Ngủ (Sleep Tracker):** Tự động tính thời lượng ngủ thực tế, đánh giá chất lượng giấc ngủ và nhật ký giấc mơ.
- 😄 **Nhật Ký Cảm Xúc & Biết Ơn (Mood & Gratitude):** Đánh giá 5 cung bậc tâm trạng, gắn nhãn yếu tố ảnh hưởng và viết 1-3 điều biết ơn mỗi ngày.
- 🌬️ **Luyện Thở 4-7-8 Thư Giãn (Mindful Breathing):** Vòng tròn thở nhịp nhàng giúp xả stress kết hợp âm thanh thiên nhiên nền (tiếng mưa rơi, sóng biển) bằng Web Audio API.
- 📊 **Thống Kê Tuần & Chuỗi Ngày Streak:** Biểu đồ trực quan và điểm số sức khỏe tổng hợp.
- ☁️ **Đồng Bộ Đám Mây Đa Thiết Bị (Cloud Sync):** Tự động đồng bộ 2 chiều giữa Điện thoại và Máy tính, hỗ trợ ghép đôi 1 chạm qua mã QR.
- 📴 **Hoạt Động Offline 100% (PWA):** Có thể thêm vào màn hình chính (Add to Home Screen) trên iOS Safari / Android Chrome để dùng như ứng dụng gốc không cần internet.

---

## 🛠️ Công Nghệ Sử Dụng

- **Frontend:** React 18, Vite
- **Styling:** Tailwind CSS, Lucide Icons
- **Audio & Haptics:** Web Audio API, Canvas Confetti
- **Storage:** LocalStorage (Offline-first) & Cloud Sync API
- **Deployment:** Netlify / Vercel / GitHub Pages

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Cục Bộ

```bash
# 1. Cài đặt dependencies
npm install

# 2. Khởi chạy dev server trên mạng nội bộ
npm run dev

# 3. Build sản phẩm
npm run build
```

---

## 📱 Hướng Dẫn Thêm Vào Màn Hình Chính Trên Điện Thoại

1. Mở link ứng dụng trên trình duyệt điện thoại.
2. **Trên iPhone (Safari):** Bấm nút **Chia sẻ** (biểu tượng ô vuông có mũi tên lên) ➔ Chọn **"Thêm vào MH chính" (Add to Home Screen)**.
3. **Trên Android (Chrome):** Bấm vào dấu **3 chấm (⋮)** ➔ Chọn **"Cài đặt ứng dụng / Thêm vào màn hình chính"**.
