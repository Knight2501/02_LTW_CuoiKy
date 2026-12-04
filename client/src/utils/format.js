// client/src/utils/format.js
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '/api').replace(/\/api\/?$/, '');
export const FALLBACK_IMAGE = `${import.meta.env.BASE_URL}placeholder-recipe.svg`;
export const resolveImageUrl = (url) =>
  !url ? FALLBACK_IMAGE : url.startsWith('http') || url.startsWith('data:') ? url : `${API_ORIGIN}${url}`;
export const handleImageError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMAGE;
};

// 90 -> "1 giờ 30 phút"; 45 -> "45 phút"; 120 -> "2 giờ"
export const formatMinutes = (m) => {
  const total = Math.max(Math.round(Number(m) || 0), 0);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} phút`;
  return minutes === 0 ? `${hours} giờ` : `${hours} giờ ${minutes} phút`;
};

// ISO 8601 -> "dd/MM/yyyy"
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
