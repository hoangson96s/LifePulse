// Utility functions for Date formatting in Vietnamese & Time calculations

const DAYS_VN = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy'
];

export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatVietnameseDate(dateObj = new Date()) {
  const dayName = DAYS_VN[dateObj.getDay()];
  const date = dateObj.getDate();
  const month = dateObj.getMonth() + 1;
  const year = dateObj.getFullYear();
  return `${dayName}, ${date} thg ${month}, ${year}`;
}

export function getCurrentTimeFormatted() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function calculateSleepDuration(bedTimeStr, wakeTimeStr) {
  if (!bedTimeStr || !wakeTimeStr) return 0;
  const [bH, bM] = bedTimeStr.split(':').map(Number);
  const [wH, wM] = wakeTimeStr.split(':').map(Number);

  let bedMinutes = bH * 60 + bM;
  let wakeMinutes = wH * 60 + wM;

  if (wakeMinutes < bedMinutes) {
    // Crosses midnight
    wakeMinutes += 24 * 60;
  }

  const diffMinutes = wakeMinutes - bedMinutes;
  return Number((diffMinutes / 60).toFixed(1));
}

export function getLast7Days() {
  const result = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayLabel = i === 0 ? 'Hôm nay' : DAYS_VN[d.getDay()].replace('Thứ ', 'T');
    result.push({
      key,
      label: dayLabel,
      fullDate: `${d.getDate()}/${d.getMonth() + 1}`
    });
  }
  return result;
}
