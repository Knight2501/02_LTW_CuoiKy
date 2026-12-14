export const API_ORIGIN = (import.meta.env.VITE_API_URL || '/api').replace(/\/api\/?$/, '');
export const FALLBACK_IMAGE = `${import.meta.env.BASE_URL}placeholder-recipe.svg`;
export const resolveImageUrl = (url) =>
  !url
    ? FALLBACK_IMAGE
    : url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:')
      ? url
      : `${API_ORIGIN}${url}`;
export const handleImageError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMAGE;
};

export const formatMinutes = (m) => {
  const total = Math.max(Math.round(Number(m) || 0), 0);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} phút`;
  return minutes === 0 ? `${hours} giờ` : `${hours} giờ ${minutes} phút`;
};

export const formatDate = (iso) => {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return '';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
};

export const DIFFICULTY_LABEL = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };
export const MEAL_LABEL = { breakfast: 'Sáng', lunch: 'Trưa', dinner: 'Tối' };
export const DAY_LABEL = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];

export const formatDateTimeVN = (iso) => {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return '';
  const time = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
  const day = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
  return `${time} · ${day}`;
};

export const getVietnamGreeting = (date = new Date()) => {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
  const hour = Number(hourStr) % 24;
  if (hour >= 5 && hour < 11) return 'Buổi sáng tốt lành!';
  if (hour >= 11 && hour < 14) return 'Buổi trưa vui vẻ!';
  if (hour >= 14 && hour < 18) return 'Buổi chiều vui vẻ!';
  if (hour >= 18) return 'Buổi tối vui vẻ!';
  return 'Buổi đêm năng suất!';
};
