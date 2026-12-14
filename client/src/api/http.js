import axios from 'axios';

const TOKEN_KEY = 'rb_token';

export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (response) => {
    const method = (response.config?.method ?? 'get').toLowerCase();
    const url = response.config?.url ?? '';
    if (['post', 'put', 'patch', 'delete'].includes(method) && !url.startsWith('/notifications')) {
      window.dispatchEvent(new Event('rb:notify-refresh'));
    }
    return response.data;
  },
  (error) => {
    const status = error.response?.status ?? 0;
    const payload = error.response?.data?.error;
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('rb:unauthorized'));
    }
    return Promise.reject({
      status,
      code: payload?.code ?? 'NETWORK_ERROR',
      message: payload?.message ?? 'Không thể kết nối tới máy chủ',
      details: payload?.details,
    });
  }
);
